# Privacy Rights Clearinghouse 750+ Data Broker Database

## Overview

[Privacy Rights Clearinghouse (PRC)](https://privacyrights.org/data-brokers) has compiled a unified database of 750+ data brokers by collecting and cross-referencing registration data from all five U.S. state registries in 2025. This represents the most comprehensive publicly available database of registered data brokers in the United States.

## Key Findings

- **750+ unique data broker groups** identified across five state registries
- **Hundreds of companies** registered in one state but failed to register in others
- PRC sent letters to enforcement agencies in each state
- CalPrivacy has since fined multiple unregistered brokers and ordered others to shut down

## State Registries

The five states with data broker registration requirements are:

### 1. California
- **Registry**: [California Privacy Protection Agency (CalPrivacy)](https://cppa.ca.gov/data_broker_registry/)
- **Download**: CSV available directly from the registry
- **Special Feature**: DELETE Act - DROP Platform (Delete Request and Opt-Out Platform)
  - Launched January 1, 2026
  - Free service for California residents
  - Submit ONE deletion request to ALL registered data brokers
  - Brokers must process requests starting August 1, 2026
  - [Sign up for DROP](https://cppa.ca.gov/data_broker_registry/)

### 2. Vermont
- **Registry**: Vermont Attorney General's Office
- **Data Collection Method**: Systematic web scraping (per PRC research)
- **First State**: Vermont pioneered data broker registry law in 2019

### 3. Texas
- **Registry**: Texas Secretary of State
- **Data Collection Method**: Systematic web scraping (per PRC research)

### 4. Oregon
- **Registry**: Oregon Department of Justice
- **Data Collection Method**: Multiple sources including license portal XML files

### 5. Montana
- **Registry**: Montana Department of Justice
- **Note**: Newest state registry

## How to Access the Data

### Direct State Registry Downloads

1. **California (Easiest)**
   - Visit: https://cppa.ca.gov/data_broker_registry/
   - Click "Download CSV" button
   - Contains: Company name, contact info, registration details
   - Updated: Periodically throughout the year
   - Historical data: 2024 CSV also available

2. **Previous Years (2021-2023)**
   - Maintained on California Department of Justice website
   - Link available from CalPrivacy registry page

### PRC Database Features

According to PRC's website, their unified database:
- Links directly to privacy policies of nearly every broker listed
- Cross-references all five state registries
- Identifies brokers that failed to register in multiple states
- Provides "more information" links for each broker

### Alternative Data Sources

1. **Optery Data Broker Directory**
   - URL: https://www.optery.com/data-brokers/
   - 640+ sites covered
   - Also available on GitHub
   - Free access to directory

2. **DataBrokersWatch.org**
   - Claims "largest publicly available database"
   - 60+ data points per broker
   - Research-focused

## Current Project Status

### What We Have
Based on our existing data files:

1. **additional-brokers.yaml**: ~150 brokers (UK, EU, US high-priority)
2. **badbool-priority-brokers.yaml**: ~50 US priority brokers
3. **eu-uk-brokers-expansion.yaml**: ~400 EU/UK brokers
4. **eu-uk-brokers-expansion-2.yaml**: ~200 additional EU/UK brokers

**Total**: ~800 brokers across US, UK, and EU

### Recommended Next Steps

1. **Download California Registry CSV**
   - Most comprehensive single-state source
   - Easy CSV format
   - Official government data
   - Updated regularly

2. **Cross-Reference with Our Data**
   - Compare California registry with our existing US brokers
   - Identify gaps in coverage
   - Add missing brokers with complete contact information

3. **Implement Import Script**
   - Create `scripts/import-california-registry.ts`
   - Parse CSV format
   - Map to our broker schema
   - Handle duplicates

4. **Consider DROP Integration**
   - California's DROP platform is the gold standard
   - Could inform our UI/UX design
   - Demonstrates what's possible with unified deletion requests

## Data Broker Categories

Common categories found in registries:

- **People Search**: BeenVerified, Spokeo, Whitepages
- **Background Checks**: Instant Checkmate, TruthFinder
- **Credit Bureaus**: Experian, Equifax, TransUnion
- **Marketing**: Acxiom, Epsilon, Oracle Data Cloud
- **Property Records**: PropertyShark, Zillow
- **Business Data**: ZoomInfo, Dun & Bradstreet
- **Genealogy**: Ancestry.com, MyHeritage
- **Phone Directories**: 411.com, AnyWho

## Legal Framework

### California DELETE Act
- Passed in 2023 (PRC co-sponsored)
- Requires data brokers to register annually
- Mandates participation in DROP platform
- Brokers must check DROP every 45 days
- Fines for non-compliance

### Other State Laws
- Vermont: First state registry (2019)
- Texas: Registration requirement
- Oregon: License portal system
- Montana: Newest addition

## Resources

- [PRC Data Brokers Page](https://privacyrights.org/data-brokers)
- [California Registry](https://cppa.ca.gov/data_broker_registry/)
- [DROP Platform](https://cppa.ca.gov/data_broker_registry/)
- [Optery Directory](https://www.optery.com/data-brokers/)

## Notes

- The PRC database interface is embedded on their website but doesn't appear to offer bulk download
- California's CSV is the most accessible bulk data source
- PRC's research methodology: Direct CSV downloads (CA), web scraping (VT, TX), XML files (OR)
- Content from PRC website has been rephrased for compliance with licensing restrictions

---

**Last Updated**: February 16, 2026
**Source**: Privacy Rights Clearinghouse 2025 Research
