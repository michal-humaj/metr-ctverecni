# Metr Čtvereční

Chrome rozšíření, které zobrazuje cenu za metr čtvereční na českém realitním portálu Sreality.cz.

## Funkce

- Automaticky detekuje cenu nemovitosti a její plochu v metrech čtverečních
- Vypočítá a zobrazí cenu za metr čtvereční přímo na stránce s detailem nemovitosti
- Zobrazuje cenu za metr čtvereční také ve výsledcích vyhledávání
- Funguje na všech typech nemovitostí (byty, domy, pozemky)

## Instalace

1. Stáhněte si tento repozitář jako ZIP soubor a rozbalte ho nebo naklonujte pomocí gitu
2. Otevřete Chrome a přejděte na stránku `chrome://extensions/`
3. Zapněte "Režim pro vývojáře" (Developer mode) v pravém horním rohu
4. Klikněte na tlačítko "Načíst nerozbalené" (Load unpacked)
5. Vyberte složku, do které jste rozbalili/naklonovali tento repozitář

## Použití

1. Přejděte na libovolnou stránku s detailem nemovitosti na Sreality.cz (např. https://www.sreality.cz/detail/prodej/byt/...)
   - Cena za metr čtvereční se zobrazí v blízkosti celkové ceny nemovitosti
2. Nebo procházejte výsledky vyhledávání na https://www.sreality.cz/hledani/...
   - Cena za metr čtvereční se zobrazí pod cenou každé nemovitosti v seznamu

## Podporované stránky

- Všechny detaily nemovitostí na doméně sreality.cz
- Stránky s výsledky vyhledávání na sreality.cz:
  - https://www.sreality.cz/hledani/byty
  - https://www.sreality.cz/hledani/domy
  - https://www.sreality.cz/hledani/byty,domy
  - a další

## Poznámky

- Rozšíření funguje na základě analýzy struktury stránky, takže změny ve struktuře webu Sreality.cz mohou ovlivnit jeho funkčnost
- U některých typů nemovitostí (např. pozemky) může být relevantní jiná metrika než cena za metr čtvereční užitné plochy 