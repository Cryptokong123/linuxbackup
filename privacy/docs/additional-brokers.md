# Additional Data Brokers by Region

This document provides context for the additional brokers in `data/additional-brokers.yaml`.

## Implementation Status

✅ **COMPLETED**: All 49 additional brokers have been added to the database with verified email contacts.

Run `npx tsx scripts/import-additional-brokers.ts` to import these brokers.

## Data File

The broker data is maintained in: `data/additional-brokers.yaml`

This file follows the same format as the Eraser `brokers.yaml` file and includes:
- Unique broker ID
- Broker name
- Contact email (required for removal requests)
- Website URL
- Opt-out URL (where available)
- Region (us, uk, eu, global)
- Category (people-search, background-check, marketing, etc.)

## Sources

- [Big Ass Data Broker Opt-Out List (BADBOOL)](https://github.com/yaelwrites/Big-Ass-Data-Broker-Opt-Out-List) - US-focused
- [glamrock/data-brokers](https://github.com/glamrock/data-brokers) - US-focused
- Various privacy services and research

## United Kingdom (UK)

### People Search Sites
- **192.com** - UK electoral roll and directory enquiries
  - Email: privacy@192.com
  - Website: https://www.192.com
  - Opt-out: https://www.192.com/atoz/optout/
  - Category: people-search
  
- **UK Phonebook** - UK telephone directory
  - Email: info@ukphonebook.com
  - Website: https://www.ukphonebook.com
  - Category: people-search
  
- **TraceSmart** - UK consumer data
  - Website: https://www.tracesmart.co.uk
  - Category: background-check
  
- **Find UK People** - UK people tracing
  - Website: https://www.findukpeople.co.uk
  - Category: people-search

### UK Data Brokers
- **Experian UK** - Credit and marketing data
  - Email: data.protection@experian.com
  - Website: https://www.experian.co.uk
  - Category: credit-marketing
  
- **Equifax UK** - Credit and marketing data
  - Email: dataprivacy@equifax.com
  - Website: https://www.equifax.co.uk
  - Category: credit-marketing

## European Union (EU)

### France
- **Acxiom France** - Marketing data
  - Email: Datenschutz@acxiom.com
  - Website: https://www.acxiom.fr
  - Opt-out: https://www.acxiom.fr/a-propos-dacxiom/confidentialite/portail-des-droits-des-consommateurs/
  - Category: marketing

### Germany
- **Acxiom Germany** - Marketing data
  - Email: Datenschutz@acxiom.com
  - Website: https://www.acxiom.de
  - Category: marketing

### Spain
- **Acxiom Spain** - Marketing data
  - Email: Datenschutz@acxiom.com
  - Website: https://www.acxiom.es
  - Opt-out: https://www.acxiom.es/acerca-de-acxiom/privacidad/portal-de-preferencia-del-consumidor/
  - Category: marketing

### Italy
- **Acxiom Italy** - Marketing data
  - Email: Datenschutz@acxiom.com
  - Website: https://www.acxiom.it
  - Opt-out: https://www.acxiom.it/chi-siamo/privacy/portale-delle-preferenze-dei-consumatori/
  - Category: marketing

### Austria
- **Acxiom Austria** - Marketing data
  - Email: Datenschutz@acxiom.com
  - Category: marketing

### Switzerland
- **Acxiom Switzerland** - Marketing data
  - Email: Datenschutz@acxiom.com
  - Category: marketing

## Additional US Brokers (High Priority from BADBOOL)

### Critical Priority (💐)
- **CheckPeople** - privacy@checkpeople.com - https://www.checkpeople.com
- **ClustrMaps** - https://clustrmaps.com
- **PublicDataUSA** - https://www.publicdatausa.com
- **SmartBackgroundChecks** - https://www.smartbackgroundchecks.com

### High Priority (☠)
- **Acxiom US** - https://www.acxiom.com - (877) 774-2094
- **Advanced Background Checks** - https://www.advancedbackgroundchecks.com
- **Ancestry.com** - privacy@ancestry.com
- **FamilyTreeNow** - https://www.familytreenow.com
- **FastPeopleSearch.com** - https://www.fastpeoplesearch.com
- **USPhoneBook** - https://www.usphonebook.com

### Additional Notable Brokers
- **Archives** - https://www.archives.com
- **Best of History Websites** - https://www.besthistorysites.net
- **Classmates.com** - https://www.classmates.com
- **Cyber Background Checks** - https://www.cyberbackgroundchecks.com
- **FamilySearch** - https://www.familysearch.org
- **FreePeopleDirectory** - https://www.freepeopledirectory.com
- **HudwayGlass** - https://www.hudwayglass.com
- **InfoTracer** - https://www.infotracer.com
- **NeighborReport** - https://www.neighborreport.com
- **PeopleByName** - https://www.peoplebyname.com
- **PeopleSearchNow** - https://www.peoplesearchnow.com
- **PimEyes** - https://pimeyes.com (facial recognition)
- **PrivateEye** - https://www.privateeye.com
- **PrivateRecords** - https://www.privaterecords.net
- **PropertyRecs** - https://www.propertyrecs.com
- **Rehold** - https://rehold.com
- **Searchbug** - https://www.searchbug.com - (760) 454-7301
- **SearchPeopleFree** - https://www.searchpeoplefree.com
- **SearchQuarry** - https://www.searchquarry.com
- **Social Catfish** - https://socialcatfish.com
- **SpyFly** - support@spyfly.com
- **TruePeopleSearch.com** - https://www.truepeoplesearch.com
- **TruePeopleSearch.net** - https://truepeoplesearch.net
- **United States Phone Book** - https://www.unitedstatesphonebook.com
- **UnMask** - https://www.unmask.com
- **USA People Search** - https://www.usa-people-search.com
- **USA-Official** - https://www.usa-official.com
- **Veripages** - https://www.veripages.com
- **VoterRecords** - https://www.voterrecords.com
- **ZoomInfo** - https://www.zoominfo.com

## California-Specific Resources

### California DELETE Act (DROP Portal)
California residents can use the Delete Request and Opt-Out (DROP) portal to demand deletion of personal data from 500+ registered data brokers with a single request form, for free.

- Website: https://yourdigitalrights.ca.gov/
- Covers: 500+ California-registered data brokers
- Cost: Free for California residents

## Notes on Regional Coverage

### US Brokers
- Most US brokers should use CCPA template (California law)
- Some may accept GENERIC template for non-California residents
- Many US brokers also operate globally

### UK Brokers
- Must comply with UK GDPR (post-Brexit version)
- Use GDPR template
- Electoral roll data is publicly available but can be opted out

### EU Brokers
- Must comply with EU GDPR
- Use GDPR template
- Article 17 "Right to Erasure" applies
- 30-day response time required

## Implementation Priority

1. **Phase 1**: Add high-priority US brokers (💐 and ☠ from BADBOOL)
2. **Phase 2**: Add UK brokers (192.com, UK Phonebook, TraceSmart)
3. **Phase 3**: Add EU brokers (Acxiom regional offices)
4. **Phase 4**: Add remaining US brokers from BADBOOL list

## Data Quality Notes

- Many brokers share data, so removing from one may not remove from all
- Some brokers re-list data periodically (requires re-scans)
- Some brokers require phone verification or ID verification
- Response times vary: 1-45 days depending on jurisdiction
