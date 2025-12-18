// Function to extract price in CZK and convert to number
function extractPrice() {
  const priceElements = document.querySelectorAll('.css-1b1ajfd');
  if (priceElements.length > 0) {
    // Get text content of the price element
    const priceText = priceElements[0].textContent.trim();
    // Remove all non-digit characters and convert to number
    const price = parseInt(priceText.replace(/\D/g, ''));
    return price;
  }
  return null;
}

// Function to extract area in square meters
function extractArea() {
  // Try to find area in multiple potential locations
  
  // First, look for "Užitná plocha" which is the most common area indicator
  const areaElements = document.querySelectorAll('.MuiBox-root.css-e2su9m, .MuiBox-root div');
  
  for (const element of areaElements) {
    const text = element.textContent.trim();
    if (text.includes('Užitná plocha')) {
      const match = text.match(/(\d+[\s\d]*)\s*m²/);
      if (match) {
        return parseInt(match[1].replace(/\s/g, ''));
      }
    }
  }
  
  // If not found, try to look for other area indications in the listing
  for (const element of areaElements) {
    const text = element.textContent.trim();
    if (text.includes('m²') && !text.includes('pozemku') && !text.includes('Zastavěná')) {
      const match = text.match(/(\d+[\s\d]*)\s*m²/);
      if (match) {
        return parseInt(match[1].replace(/\s/g, ''));
      }
    }
  }
  
  // As a fallback, try to extract from the headline which often contains the area
  const headlineElement = document.querySelector('.css-h2bhwn');
  if (headlineElement) {
    const headlineText = headlineElement.textContent;
    const match = headlineText.match(/(\d+[\s\d]*)\s*m²/);
    if (match) {
      return parseInt(match[1].replace(/\s/g, ''));
    }
  }
  
  return null;
}

// Function to extract data from a search result item
function extractDataFromSearchItem(item) {
  try {
    // Extract price from the search item - looking for the price display (e.g., "12 300 000 Kč")
    const priceElement = item.querySelector('p.css-ca9wwd');
    if (!priceElement) {
      return null;
    }
    
    const priceText = priceElement.textContent.trim();
    const price = parseInt(priceText.replace(/\D/g, ''));
    
    // Extract area from the property title (e.g., "Prodej bytu 3+kk 78 m²")
    const titleElement = item.querySelector('p.css-d7upve:first-child');
    if (!titleElement) {
      return null;
    }
    
    const titleText = titleElement.textContent.trim();
    // Look specifically for the area pattern in the format seen in the screenshot
    const areaMatch = titleText.match(/(\d+)\s*m²/);
    
    if (areaMatch) {
      const area = parseInt(areaMatch[1]);
      return { price, area };
    }
    
    return null;
  } catch (error) {
    return null;
  }
}

// Function to create a price per sq meter element for search results
function createPricePerSqMeterElement(pricePerSqMeter) {
  const element = document.createElement('p');
  element.className = 'metr-ctverecni-search-indicator';
  
  // Format the price with spaces as thousand separators (Czech format)
  const formattedPrice = pricePerSqMeter.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  
  // Set the text content
  element.textContent = `${formattedPrice} Kč/m²`;
  
  // Style the element to match the site's style - based on actual screenshot
  element.style.color = '#5e88bd';
  element.style.margin = '4px 0 0 0';
  element.style.padding = '0';
  element.style.fontSize = '14px';
  element.style.fontWeight = '600';
  element.style.display = 'block';
  element.style.width = '100%';
  
  return element;
}

// Flag to prevent multiple executions in quick succession
let isProcessing = false;
// Flag to indicate if we've already displayed the price on detail page
let isDisplayed = false;
// Store the current URL to detect changes
let currentUrl = window.location.href;
// Track processed search items to avoid duplicates
const processedSearchItems = new Set();

// Function to reset state when URL changes to a new detail page
function resetState() {
  isDisplayed = false;
  const existingElement = document.getElementById('metr-ctverecni-indicator');
  if (existingElement) {
    existingElement.remove();
  }
}

// Function to check if we're on a detail page
function isDetailPage() {
  return window.location.href.includes('/detail/');
}

// Function to check if we're on a search results page
function isSearchPage() {
  return window.location.href.includes('/hledani/');
}

// Function to calculate and display price per square meter
function calculateAndDisplayPricePerSqMeter() {
  // Only process on detail pages
  if (!isDetailPage()) return;
  
  // Prevent multiple executions in quick succession
  if (isProcessing || isDisplayed) return;
  
  isProcessing = true;
  
  const price = extractPrice();
  const area = extractArea();
  
  if (price && area) {
    const pricePerSqMeter = Math.round(price / area);
    
    // Format the price with spaces as thousand separators (Czech format)
    const formattedPrice = pricePerSqMeter.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
    
    // Create or update the price per sq meter element
    let pricePerSqMeterElement = document.getElementById('metr-ctverecni-indicator');
    
    if (!pricePerSqMeterElement) {
      // Create the element if it doesn't exist
      pricePerSqMeterElement = document.createElement('div');
      pricePerSqMeterElement.id = 'metr-ctverecni-indicator';
      
      // Style the element to make it stand out
      pricePerSqMeterElement.style.position = 'relative';
      pricePerSqMeterElement.style.backgroundColor = '#f3f5f8';
      pricePerSqMeterElement.style.color = '#1c1c1c';
      pricePerSqMeterElement.style.padding = '10px 15px';
      pricePerSqMeterElement.style.margin = '10px 0';
      pricePerSqMeterElement.style.borderRadius = '4px';
      pricePerSqMeterElement.style.fontSize = '18px';
      pricePerSqMeterElement.style.fontWeight = 'bold';
      pricePerSqMeterElement.style.display = 'flex';
      pricePerSqMeterElement.style.alignItems = 'center';
      pricePerSqMeterElement.style.boxShadow = '0 1px 3px rgba(0,0,0,0.12)';
      
      // Try multiple selectors to find the right place to insert
      const selectors = [
        '.MuiStack-root.css-1mqnyxk', // Primary selector
        '.MuiStack-root.css-13wni79', // Fallback selector
        '.css-1b1ajfd', // Price element
        'h1.css-h2bhwn', // Property title element
        'dt:contains("Celková cena:")' // Price label
      ];
      
      let inserted = false;
      
      for (const selector of selectors) {
        const container = document.querySelector(selector);
        if (container) {
          if (selector === '.css-1b1ajfd') {
            // If it's the price element, insert after it
            container.parentNode.insertBefore(pricePerSqMeterElement, container.nextSibling);
          } else {
            // Otherwise append to the container
            container.appendChild(pricePerSqMeterElement);
          }
          inserted = true;
          break;
        }
      }
      
      if (!inserted) {
        // Last resort: find any element with price information
        const priceInfo = document.querySelector('*:contains("Kč")');
        if (priceInfo) {
          priceInfo.parentNode.appendChild(pricePerSqMeterElement);
        }
      }
    }
    
    // Update the text content
    pricePerSqMeterElement.textContent = `${formattedPrice} Kč/m²`;
    
    // Mark as displayed to prevent further processing
    isDisplayed = true;
  }
  
  isProcessing = false;
}

// Function to process search results page
function processSearchResults() {
  if (!isSearchPage()) return;
  
  // Directly target the property cards visible in the screenshot
  const searchItems = Array.from(document.querySelectorAll('a[href^="/detail/"]')).map(
    a => a.closest('li')
  ).filter(Boolean);
  
  if (searchItems.length === 0) {
    // Try a more generic approach if specific targeting fails
    const allListItems = document.querySelectorAll('li');
    
    allListItems.forEach(item => {
      // Check if this list item contains property information
      const hasPrice = item.querySelector('.css-ca9wwd');
      const hasTitle = item.querySelector('.css-d7upve');
      if (hasPrice && hasTitle) {
        processSearchItem(item);
      }
    });
    return;
  }
  
  // Process each search item found
  searchItems.forEach(item => processSearchItem(item));
}

// Separate function to process a single search item
function processSearchItem(item) {
  // Skip if no item
  if (!item) return;
  
  // Use the href of the link as a unique identifier
  const link = item.querySelector('a[href^="/detail/"]');
  const itemId = link ? link.getAttribute('href') : item.id || `generated-${Math.random().toString(36).substr(2, 9)}`;
  
  // Skip already processed items
  if (processedSearchItems.has(itemId)) return;
  
  // Get the container where we'll insert our price per sq meter
  // Based on the screenshot, we want to insert after the price element
  const priceElement = item.querySelector('.css-ca9wwd');
  if (!priceElement) {
    return;
  }
  
  // Check if we already added a price indicator to this item
  if (item.querySelector('.metr-ctverecni-search-indicator')) return;
  
  // Extract data from the search item
  const data = extractDataFromSearchItem(item);
  
  if (data && data.price && data.area) {
    const pricePerSqMeter = Math.round(data.price / data.area);
    
    // Create price per sq meter element
    const pricePerSqMeterElement = createPricePerSqMeterElement(pricePerSqMeter);
    
    // Add it after the price element
    const container = priceElement.parentNode;
    container.appendChild(pricePerSqMeterElement);
    
    // Mark this item as processed
    processedSearchItems.add(itemId);
  }
}

// Function to handle DOM changes, with debounce
let domChangeTimeout = null;
function handleDomChange() {
  // Clear any existing timeout
  if (domChangeTimeout) {
    clearTimeout(domChangeTimeout);
  }
  
  // Set a new timeout for debouncing
  domChangeTimeout = setTimeout(() => {
    // Process detail page
    if (!isDisplayed && isDetailPage()) {
      calculateAndDisplayPricePerSqMeter();
    }
    
    // Process search results page
    if (isSearchPage()) {
      processSearchResults();
    }
  }, 500);
}

// Function to monitor URL changes
function checkUrlChange() {
  if (window.location.href !== currentUrl) {
    const oldUrl = currentUrl;
    currentUrl = window.location.href;
    
    // If both old and new URLs are detail pages but different, or we're entering a detail page
    if ((oldUrl.includes('/detail/') && currentUrl.includes('/detail/') && oldUrl !== currentUrl) || 
        (!oldUrl.includes('/detail/') && currentUrl.includes('/detail/'))) {
      resetState();
      // After URL change, wait for content to load before trying to calculate
      setTimeout(handleDomChange, 1000);
    }
    
    // If we've navigated to a search page from a different type of page
    if (!oldUrl.includes('/hledani/') && currentUrl.includes('/hledani/')) {
      // Clear processed items when navigating to a new search page
      processedSearchItems.clear();
      setTimeout(handleDomChange, 1000);
    }
    
    // If we've navigated between different search pages (like changing filters)
    if (oldUrl.includes('/hledani/') && currentUrl.includes('/hledani/') && oldUrl !== currentUrl) {
      // Clear processed items when navigating to a different search page
      processedSearchItems.clear();
      setTimeout(handleDomChange, 1000);
    }
  }
}

// Set up initial page processing and event listeners
function initialize() {
  // Process the current page based on its type
  if (isDetailPage()) {
    handleDomChange();
  } else if (isSearchPage()) {
    processSearchResults();
  }
  
  // Set up URL change detection - necessary for SPA navigation
  setInterval(checkUrlChange, 500);
  
  // Listen for page navigation events (for SPA navigation)
  window.addEventListener('popstate', function() {
    setTimeout(() => {
      if (isDetailPage()) {
        resetState();
        handleDomChange();
      } else if (isSearchPage()) {
        processedSearchItems.clear();
        processSearchResults();
      }
    }, 500);
  });
  
  // Set up the mutation observer to detect DOM changes
  setupMutationObserver();
  
  // Schedule additional checks for search pages
  if (isSearchPage()) {
    // Run multiple times to catch any lazy-loaded content
    setTimeout(processSearchResults, 1000);
    setTimeout(processSearchResults, 2000);
    setTimeout(processSearchResults, 5000);
  }
}

// Set up a mutation observer to monitor DOM changes
function setupMutationObserver() {
  const observerTarget = document.querySelector('body');
  if (!observerTarget) return;
  
  const observer = new MutationObserver((mutations) => {
    let shouldProcessDetailPage = false;
    let shouldProcessSearchPage = false;
    
    // Check if any mutations might affect our target elements
    for (const mutation of mutations) {
      if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
        for (const node of mutation.addedNodes) {
          if (node.nodeType !== Node.ELEMENT_NODE) continue;
          
          // For search pages, look for added list items or price elements
          if (isSearchPage() && 
              (node.tagName === 'LI' || 
               node.querySelector('.css-ca9wwd') || 
               node.querySelector('a[href^="/detail/"]'))) {
            shouldProcessSearchPage = true;
          }
          
          // For detail pages, look for price or area information
          if (isDetailPage() && !isDisplayed &&
              (node.querySelector('.css-1b1ajfd') || 
               node.textContent.includes('Kč') ||
               node.textContent.includes('m²'))) {
            shouldProcessDetailPage = true;
          }
        }
      }
    }
    
    // Process the page if needed
    if (shouldProcessDetailPage) {
      handleDomChange();
    }
    
    if (shouldProcessSearchPage) {
      processSearchResults();
    }
  });
  
  // Start observing
  observer.observe(observerTarget, { 
    childList: true,
    subtree: true,
    attributes: false,
    characterData: false
  });
}

// Execute initialization when DOM is ready
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initialize);
} else {
  initialize();
}

// Also run on window load as a fallback
window.addEventListener('load', () => {
  if (isDetailPage()) {
    handleDomChange();
  } else if (isSearchPage()) {
    processSearchResults();
  }
}); 