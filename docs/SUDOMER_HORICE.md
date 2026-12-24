# Sudoměř a Hořice

Nové partie používají revizi 2. Obě bitvy zachovávají terén, výchozí postavení,
složení vojsk, automatickou obranu, krycí palbu i chorál. Hráč si může pole
prohlédnout přes **Cíle → Ukázat na mapě**. Obsazení se může během boje změnit.
Rozhoduje stav při vyhodnocení. Prchající oddíl nedrží pole a po návratu do
boje ho může znovu obsadit.

## Sudoměř, 25. března 1420

Po poslední akci protivníka ve **12. kole** musí být splněny obě podmínky.

- V úžině držíte aspoň jedno ze čtyř polí `[9,5]`, `[9,6]`, `[10,5]`, `[10,6]`.
  Počítá se sepnutý vůz mimo pochod, cepníci nebo sudličníci. Kušníci na
  zadních polích mohou krýt obránce palbou.
- Z původních 13 oddílů jich na mapě zůstalo alespoň 7. Pokud z protivníků
  zbyl jen velitel nebo vůbec nikdo, tato početní hranice odpadá.
  I tehdy máte do konce bitvy čas úžinu znovu obsadit.

**Bonus** získáte při vítězství za aspoň jeden zachráněný vůz kdekoli na mapě.
Při ztrátě všech vozů i pěchoty pro boj zblízka bitva končí porážkou.

Vyberte vůz a rozkazem **Celá linie** sepněte všechny tři. Dva stojí v úžině,
třetí před ní. Přesuňte jižní cepníky z `[12,6]` přes `[12,7]` k `[10,7]` a Žižku
za nimi na `[11,7]`. Odtud dosáhne ke všem třem výchozím polím vozů.
Po ztrátě obránce úžiny pomůže přesun pěchoty do mezery. V testovací partii
58 007 tak po ztrátě všech vozů udrželi cepníci pole `[9,5]`.

Obrana houfu za vozy a odchod protivníka kolem západu slunce vycházejí
z [Husitské kroniky Vavřince z Březové v článku Jaroslava Jiříka, s. 267](https://www.prachenskemuzeum.cz/files/prachenske-muzeum-v-pisku-2020-web-ul.pdf#page=134).
Úžinu a cestu bahnitým dnem vypuštěného Škaredého popisuje
[Jan Biederman z VHÚ](https://www.vhu.cz/bitva-u-sudomere-s-vozy-proti-zeleznym-panum/).
Herní časový limit zastupuje soumrak.

## Hořice, duben 1423

Na konci vlastního tahu musí platit současně tři podmínky. Hra je zkontroluje
ještě po poslední akci protivníka ve **14. kole**, kdy může rozhodnout krycí palba.

| Cíl | Požadavek |
|---|---|
| Vyřazení | Alespoň 25 ze 41 nepřátelských oddílů. Počítají se zničené i uprchlé oddíly. Prchání na mapě a nařízený ústup se do počtu nezapočítají. |
| 1 · Gothard | Alespoň dvě ze čtyř polí od `[8,5]` po `[11,5]`. Počítá se kterýkoli bojeschopný vlastní oddíl včetně velitele. |
| 2 · Výpad | Alespoň dvě pole ve sloupcích 6 až 13 v řádcích 8 a 9. Počítá se jízda a pěchota pro boj zblízka v libovolné kombinaci. |

**Bonus** získáte za záchranu obou děl při vítězství. Bitva končí porážkou,
pokud zbývají méně než čtyři vlastní oddíly celkem nebo méně než dva oddíly
vhodné pro výpad. Ztraceného protivníka už nemusíte hledat. Po jeho úplném
vyřazení stále potřebujete obsadit obě oblasti.

Šest vozů je už sepnutých. Připravte jízdu za křídly a z vrcholu kryjte svah
palbou. Na začátku čtvrtého kola ztrácí nepřátelská jízda bonus nárazu.
Od čtvrtého kola při nejméně 15 vyřazených začíná protivník na začátku
svého tahu ustupovat k `[9,12]`. Na dosah dál bojuje. Hlášení pomáhá výpad
načasovat. Lze vyhrát i před ním. V partii 58 001 začal ústup ve čtvrtém
kole a záloha dokončila výpad v šestém.

Výstup k vozům a následné nasazení čerstvých sil popisují
[Staré letopisy české v článku Evy Ulrychové, s. 148](https://www.muzeum-turnov.cz/wp-content/uploads/2026/11/ZCRP-c.-26_2013.pdf#page=148).
Pro umístění obrany na Gothard viz [historii města Hořice](https://infocentrum.horice.org/o-meste/historie).
Hra vyjadřuje obtížný postup do svahu ztrátou nárazu. Jezdci ve hře zůstávají
na koních. U obou bitev jsou měřítko mapy, počty, vyznačená pole a načasování
událostí autorským rozhodnutím.

## Uložené pozice a Kronika

Pozice s revizí 1 i starší pozice bez čísla revize zachovávají své cíle,
bonusy, události a chování protivníka. Nový začátek bitvy používá revizi 2.
Kronika rozliší nové výsledky podle uložených počtů v `narrative.causeway`
a `narrative.counterattack`. Původní záznamy se nepřepisují.

## Výsledky místních zkoušek

Série z 24. 12. 2026 obsahuje 15 800 partií. Při čekání hráč jen ukončuje
tahy. Prvních 5 000 pokusů v každé bitvě lze porovnat se stejnými počátečními
hodnotami generátoru před změnou. Dalších 1 000 pokusů je nových.

| Bez rozkazů | Před změnou | Po změně | Nová série | Pouze chorál |
|---|---:|---:|---:|---:|
| Sudoměř | 576 / 5 000 | 0 / 5 000 | 0 / 1 000 | 0 / 240 |
| Hořice | 224 / 5 000 | 0 / 5 000 | 0 / 1 000 | 0 / 280 |

Aktivní postupy vycházejí ze stejných 100 počátečních hodnot (58 001 až
58 100) s pověstí 50, bez mlhy a bez chorálu. Počet výher se vztahuje
ke konkrétním automaticky hraným taktikám. Obě nejpodrobněji zkoušené
taktiky zadávají průměrně kolem 50 útoků za partii. Obtížnost pro nové
hráče zbývá posoudit při hraní s lidmi.

| Bitva a rozkazy | Výhry ze 100 | Z toho s bonusem |
|---|---:|---:|
| Sudoměř, jen sepnout vozy | 0 | 0 |
| Sudoměř, sepnout a útočit z výchozích míst | 4 | 4 |
| Sudoměř, sepnout, přiblížit Žižku a doplňovat pěchotu bez ručních útoků | 68 | 37 |
| Sudoměř, krýt jižní bok, přisunout Žižku, doplňovat pěchotu a řídit palbu | 85 | 64 |
| Hořice, výpad v prvním kole | 21 | 13 |
| Hořice, pěší výpad v šestém kole | 52 | 42 |
| Hořice, přesun jízdy za křídla a výpad po zprávě o ústupu | 93 | 63 |

- Ve 100 opakováních s mlhou zůstaly výsledky doporučených postupů 85 a 93 výher.
  Čekání s mlhou nepřineslo žádnou. Zvlášť se zkoušely krajní pověsti 0 a 100.
- `node scripts/test-sudomer-horice.js` spustí 37 testů včetně 12 celých bitev
  s opakovaným načtením pozice. Ověřuje i staré výhry čekáním č. 25 a 43.
  Je součástí `node scripts/check.js`.
- `node scripts/audit-objectives.js --json` ověřil 242 případů v 18 misích
  v češtině a angličtině. V oddělené kontrole prvních 1 000 počátečních
  hodnot každé mise se záznamy všech ostatních 16 bitev shodovaly se starším
  měřením. Mimo tyto dvě bitvy se podařilo zopakovat všech 45 dříve nalezených
  výher bez rozkazu u Nekmíře, Vítkova, Žatce a Ústí.
- Chromium a WebKit pokryly mapy, cíle a ovládání ve dvou jazycích, při
  šířkách 320 až 1 280 px. V každé bitvě se dohrála výhra i porážka včetně
  záznamu do Kroniky. Mobilní rozměry a dotyk byly emulované.
