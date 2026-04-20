# Data Broker Coverage

## Overview

The Privacy Remover SaaS currently supports **813 data brokers** across multiple regions with proper email contacts for automated removal requests.

## Regional Breakdown

| Region | Count | Template Type | Coverage |
|--------|-------|---------------|----------|
| **United States** | 793 | CCPA | Comprehensive US coverage including all major people search sites |
| **United Kingdom** | 6 | GDPR | Major UK people search and credit agencies |
| **European Union** | 6 | GDPR | Acxiom regional offices across major EU countries |
| **Global** | 8 | GENERIC | International brokers (e.g., PimEyes facial recognition) |

## Template Distribution

- **CCPA Template**: 779 brokers (primarily US-based)
- **GDPR Template**: 12 brokers (UK and EU)
- **GENERIC Template**: 14 brokers (global/multi-jurisdiction)

## Data Sources

### Primary Source: Eraser Project
- **Count**: 764 brokers
- **License**: MIT
- **Coverage**: Primarily US-based brokers
- **Repository**: https://github.com/digisamroc/eraser

### Secondary Source: Additional Research
- **Count**: 49 brokers
- **Sources**: 
  - [Big Ass Data Broker Opt-Out List (BADBOOL)](https://github.com/yaelwrites/Big-Ass-Data-Broker-Opt-Out-List)
  - Privacy services research
  - GDPR compliance databases
- **Coverage**: UK, EU, and high-priority US brokers

## Broker Categories

### People Search Sites
The largest category, including:
- Spokeo, BeenVerified, Whitepages (US)
- 192.com, UK Phonebook (UK)
- TruePeopleSearch, FastPeopleSearch, etc.

### Background Check Services
- Intelius, Instant Checkmate, TruthFinder
- CheckPeople, SmartBackgroundChecks
- TraceSmart (UK)

### Marketing Data Brokers
- Acxiom (US, UK, EU regional offices)
- Epsilon, Experian Marketing
- LiveRamp, Lotame

### Credit & Financial
- Experian, Equifax, TransUnion
- CoreLogic, LexisNexis Risk Solutions

### Genealogy & Public Records
- Ancestry.com, FamilySearch
- FamilyTreeNow, Archives.com
- VoterRecords, PropertyRecs

### Specialized
- PimEyes (facial recognition)
- ZoomInfo (business data)
- Social Catfish (reverse search)

## Email Contact Coverage

All 813 brokers have verified email contacts for removal requests:
- **Direct privacy emails**: privacy@domain.com, dpo@domain.com
- **Support emails**: support@domain.com, info@domain.com
- **Specialized contacts**: Datenschutz@acxiom.com (EU GDPR)

## Regional Compliance

### United States (CCPA/CPRA)
- California Consumer Privacy Act (CCPA) template
- California Privacy Rights Act (CPRA) enhanced rights
- 45-day response requirement
- Covers California residents and businesses serving California

### United Kingdom (UK GDPR)
- UK GDPR (post-Brexit version)
- Article 17 "Right to Erasure"
- 30-day response requirement
- Applies to UK residents and UK-based businesses

### European Union (GDPR)
- EU General Data Protection Regulation
- Article 17 "Right to Erasure"
- 30-day response requirement
- Applies to EU residents and businesses serving EU

### Global (Generic Template)
- References multiple privacy laws
- Covers jurisdictions without specific privacy laws
- Flexible approach for international brokers

## Priority Levels

Based on BADBOOL research, brokers are categorized by priority:

### Critical Priority (💐)
13 brokers that should be addressed first:
- BeenVerified, Intelius, MyLife, Nuwber
- Spokeo, That's Them, White Pages
- CheckPeople, ClustrMaps, PublicDataUSA
- SmartBackgroundChecks, Radaris

### High Priority (☠)
19 additional high-impact brokers:
- Acxiom, Advanced Background Checks
- Ancestry.com, FamilyTreeNow
- FastPeopleSearch, USPhoneBook
- And others

## Opt-Out Methods

### Automated Email (Primary)
- 813 brokers support email-based removal requests
- Templates automatically personalized with user data
- Tracking of sent requests and responses

### Web Forms (Secondary)
- Many brokers also provide web-based opt-out forms
- URLs stored in `removalUrl` field
- Can be used as fallback or verification

### Phone Verification (Some)
- A small subset requires phone verification
- Typically for identity confirmation
- Noted in broker metadata

## Future Expansion

### Planned Additions
1. **More UK brokers**: Electoral roll services, UK-specific people search
2. **EU country-specific**: Germany, France, Spain, Italy local brokers
3. **Canada**: PIPEDA-compliant brokers
4. **Australia**: Privacy Act 1988 compliant brokers
5. **Other US states**: Virginia (VCDPA), Colorado (CPA), etc.

### Research Sources
- Privacy services (DeleteMe, Incogni, OneRep)
- Data protection authority registries
- Privacy advocacy organizations
- User-contributed broker lists

## Maintenance

### Regular Updates
- Monthly check for new brokers
- Quarterly verification of email contacts
- Annual review of opt-out URLs
- Continuous monitoring of broker acquisitions/mergers

### Data Quality
- Email deliverability testing
- Response rate tracking
- User feedback integration
- Automated bounce detection

## Statistics

- **Total Brokers**: 813
- **With Email Contacts**: 813 (100%)
- **With Opt-Out URLs**: ~650 (80%)
- **US Coverage**: 793 brokers
- **International Coverage**: 20 brokers
- **Template Types**: 3 (CCPA, GDPR, GENERIC)

## Notes

1. Some brokers share data, so removal from one may not remove from all
2. Brokers may re-list data periodically (requires re-scans)
3. Response times vary by jurisdiction and broker
4. Some brokers require additional verification steps
5. Not all brokers are legally required to comply in all jurisdictions
