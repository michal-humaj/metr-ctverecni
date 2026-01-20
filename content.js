/**
 * Metr Čtvereční - Chrome Extension for sreality.cz
 * Displays price per square meter for properties
 */

(function() {
  'use strict';

  const CONFIG = {
    DEBOUNCE_DELAY: 300,
    RETRY_DELAYS: [300, 600, 1000, 2000, 4000],
    INDICATOR_CLASS: 'metr-ctverecni-indicator'
  };

  let currentUrl = window.location.href;
  let processedItems = new Set();
  let detailPageProcessed = false;

  // ============================================
  // UTILITY FUNCTIONS
  // ============================================

  function formatPrice(number) {
    return number.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function extractNumber(text) {
    if (!text) return null;
    // Remove zero-width characters and other invisible Unicode
    const cleaned = text.replace(/[\u200B-\u200D\uFEFF\u00A0]/g, '').replace(/[^\d]/g, '');
    const num = parseInt(cleaned, 10);
    return isNaN(num) ? null : num;
  }

  function cleanText(text) {
    if (!text) return '';
    // Remove zero-width characters and normalize spaces
    return text.replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/\u00A0/g, ' ').trim();
  }

  function extractArea(text) {
    if (!text) return null;
    const match = text.match(/(\d+)\s*m[²2]/i);
    return match ? parseInt(match[1], 10) : null;
  }

  function debounce(func, wait) {
    let timeout;
    return function(...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  }

  // ============================================
  // PAGE TYPE DETECTION
  // ============================================

  function isDetailPage() {
    return window.location.pathname.includes('/detail/');
  }

  function isSearchPage() {
    const path = window.location.pathname;
    return path.includes('/hledani/') || path.includes('/ulozene-hledani/');
  }

  // ============================================
  // DETAIL PAGE LOGIC
  // ============================================

  function processDetailPage() {
    // Skip if already processed this detail page
    if (detailPageProcessed && document.querySelector(`.${CONFIG.INDICATOR_CLASS}`)) {
      return;
    }

    // Get price from paragraph after h1
    const h1 = document.querySelector('h1');
    if (!h1) return;
    
    // Find the price element - it's a paragraph sibling of h1
    const container = h1.parentElement;
    if (!container) return;
    
    const paragraphs = container.querySelectorAll('p');
    let priceElement = null;
    let priceText = null;
    
    // Find the paragraph with the price (contains Kč)
    for (const p of paragraphs) {
      const text = cleanText(p.textContent);
      if (text.includes('Kč') && text.length < 50) {
        priceElement = p;
        priceText = text;
        break;
      }
    }
    
    if (!priceElement || !priceText) return;
    
    const price = extractNumber(priceText);
    if (!price || price < 10000) return;

    // Get area - MUST use "Užitná plocha" for houses (not pozemek or zastavěná)
    let area = null;
    
    // Look for "Užitná plocha" specifically in the page
    const allElements = document.querySelectorAll('*');
    for (const el of allElements) {
      if (el.children.length === 0) {
        const text = cleanText(el.textContent);
        if (text.startsWith('Užitná plocha') && text.includes('m')) {
          area = extractArea(text);
          if (area) break;
        }
      }
    }

    // Fallback: extract from h1 title (first number before m²)
    // But only if it's NOT a house with "pozemek" in the title
    if (!area) {
      const h1Text = cleanText(h1.textContent);
      if (!h1Text.includes('pozemek')) {
        area = extractArea(h1Text);
      }
    }

    if (!area) return;

    // Remove any existing indicator before adding new one
    document.querySelectorAll(`.${CONFIG.INDICATOR_CLASS}`).forEach(el => el.remove());

    // Calculate and display
    const pricePerSqm = Math.round(price / area);
    
    const indicator = document.createElement('div');
    indicator.className = CONFIG.INDICATOR_CLASS;
    indicator.textContent = `${formatPrice(pricePerSqm)} Kč/m²`;
    
    Object.assign(indicator.style, {
      backgroundColor: '#e8f4e8',
      color: '#2d5a2d',
      padding: '8px 16px',
      borderRadius: '6px',
      fontSize: '16px',
      fontWeight: '600',
      display: 'inline-block',
      marginTop: '8px',
      border: '1px solid #b8d4b8'
    });

    // Insert after price element
    priceElement.parentNode.insertBefore(indicator, priceElement.nextSibling);
    detailPageProcessed = true;
  }

  // ============================================
  // SEARCH PAGE LOGIC
  // ============================================

  function processSearchPage() {
    const propertyLinks = document.querySelectorAll('a[href*="/detail/"]');
    
    propertyLinks.forEach(link => {
      const listItem = link.closest('li');
      if (!listItem) return;

      const itemId = link.getAttribute('href');
      if (processedItems.has(itemId)) return;
      if (listItem.querySelector(`.${CONFIG.INDICATOR_CLASS}`)) {
        processedItems.add(itemId);
        return;
      }

      const paragraphs = link.querySelectorAll('p');
      if (paragraphs.length < 2) return;

      const titleParagraph = paragraphs[0];
      const priceParagraph = paragraphs[paragraphs.length - 1];

      const titleText = cleanText(titleParagraph.textContent);
      const priceText = cleanText(priceParagraph.textContent);
      
      if (!priceText.includes('Kč')) return;

      let area = null;
      if (titleText.includes('pozemek')) {
        const beforePozemek = titleText.split('pozemek')[0];
        area = extractArea(beforePozemek);
      } else {
        area = extractArea(titleText);
      }
      
      const price = extractNumber(priceText);
      
      if (!price || !area) return;

      const pricePerSqm = Math.round(price / area);

      const indicator = document.createElement('p');
      indicator.className = CONFIG.INDICATOR_CLASS;
      indicator.textContent = `${formatPrice(pricePerSqm)} Kč/m²`;
      
      Object.assign(indicator.style, {
        color: '#2d7d2d',
        fontSize: '13px',
        fontWeight: '600',
        margin: '4px 0 0 0'
      });

      priceParagraph.parentNode.appendChild(indicator);
      processedItems.add(itemId);
    });
  }

  // ============================================
  // MAIN PROCESSING
  // ============================================

  function processPage() {
    if (isDetailPage()) {
      processDetailPage();
    } else if (isSearchPage()) {
      processSearchPage();
    }
  }

  const debouncedProcess = debounce(processPage, CONFIG.DEBOUNCE_DELAY);

  // ============================================
  // URL CHANGE DETECTION (SPA Navigation)
  // ============================================

  function resetState() {
    // Remove all existing indicators
    document.querySelectorAll(`.${CONFIG.INDICATOR_CLASS}`).forEach(el => el.remove());
    // Reset detail page flag
    detailPageProcessed = false;
    // Don't clear processedItems for search - only for detail page transitions
  }

  function handleUrlChange() {
    if (window.location.href !== currentUrl) {
      const oldUrl = currentUrl;
      currentUrl = window.location.href;
      
      // Reset state on navigation
      resetState();
      
      // If navigating to a different search page, clear processed items
      if (isSearchPage() && (!oldUrl.includes('/hledani/') || oldUrl !== currentUrl)) {
        processedItems.clear();
      }
      
      // Process with retries for dynamic content
      CONFIG.RETRY_DELAYS.forEach(delay => {
        setTimeout(processPage, delay);
      });
    }
  }

  // ============================================
  // INITIALIZATION
  // ============================================

  function init() {
    // Initial processing with retries
    processPage();
    CONFIG.RETRY_DELAYS.forEach(delay => {
      setTimeout(processPage, delay);
    });

    // URL change detection (polling for SPA)
    setInterval(handleUrlChange, 300);

    // DOM mutation observer for dynamic content
    const observer = new MutationObserver((mutations) => {
      let shouldProcess = false;
      
      for (const mutation of mutations) {
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
          for (const node of mutation.addedNodes) {
            if (node.nodeType === Node.ELEMENT_NODE) {
              // Check for relevant content
              if (node.querySelector?.('a[href*="/detail/"]') ||
                  node.querySelector?.('h1') ||
                  node.textContent?.includes('Kč') ||
                  node.textContent?.includes('m²')) {
                shouldProcess = true;
                break;
              }
            }
          }
        }
        if (shouldProcess) break;
      }

      if (shouldProcess) {
        debouncedProcess();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    // Handle browser back/forward
    window.addEventListener('popstate', () => {
      resetState();
      CONFIG.RETRY_DELAYS.forEach(delay => {
        setTimeout(processPage, delay);
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
