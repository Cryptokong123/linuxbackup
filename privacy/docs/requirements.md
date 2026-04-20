# Requirements Document: Privacy Remover SaaS

## Introduction

The Privacy Remover SaaS is a comprehensive data broker removal service that automates the process of removing user data from 750+ data brokers across the US, UK, and EU. Built on the open-source Eraser project foundation, this commercial SaaS provides an affordable, privacy-first solution for individuals seeking to reclaim their digital privacy. The system handles the entire removal lifecycle: from initial profile creation through automated removal requests, response monitoring, action management, and ongoing re-scans.

## Glossary

- **System**: The Privacy Remover SaaS application
- **User**: An authenticated individual using the service
- **Privacy_Profile**: Encrypted collection of user's personal information used for removal requests
- **Data_Broker**: A company that collects and sells personal information
- **Removal_Request**: An automated email sent to a data broker requesting data removal
- **Removal_Record**: Database entry tracking a removal attempt and its status
- **Response_Category**: Classification of broker response (auto-removed, needs_action, requires_id, etc.)
- **Action_Queue**: List of broker responses requiring user intervention
- **Re_Scan**: Automated follow-up removal request sent after initial removal
- **Subscription_Tier**: User's payment level (FREE, BASIC, PRIORITY)
- **Clerk**: Third-party authentication service
- **Stripe**: Third-party payment processing service
- **AWS_SES**: Amazon Simple Email Service for sending removal requests
- **Eraser_Database**: Open-source YAML database of 750+ data brokers and templates

## Requirements

### Requirement 1: User Authentication and Account Management

**User Story:** As a new user, I want to create an account using email or social login, so that I can access the privacy removal service securely.

#### Acceptance Criteria

1. WHEN a user visits the signup page, THE System SHALL display authentication options via Clerk (email, Google, GitHub)
2. WHEN a user completes authentication, THE System SHALL create a User record with a unique identifier
3. WHEN a user logs in, THE System SHALL verify credentials via Clerk and establish an authenticated session
4. WHEN a user logs out, THE System SHALL terminate the session and clear authentication tokens
5. THE System SHALL store only the Clerk user ID and subscription metadata, not authentication credentials

### Requirement 2: Subscription Management and Payment Processing

**User Story:** As a user, I want to subscribe to a paid tier, so that I can access automated removal features.

#### Acceptance Criteria

1. THE System SHALL provide three subscription tiers: FREE (view only), BASIC ($4.99/month), PRIORITY ($9.99/month)
2. WHEN a user selects a paid tier, THE System SHALL redirect to Stripe checkout
3. WHEN Stripe confirms payment, THE System SHALL update the User record with subscription tier and status
4. WHEN a subscription payment fails, THE System SHALL downgrade the user to FREE tier and send notification
5. WHEN a user cancels subscription, THE System SHALL maintain access until the billing period ends
6. THE System SHALL sync subscription status with Stripe webhooks in real-time

### Requirement 3: Privacy Profile Creation and Management

**User Story:** As a user, I want to create a comprehensive privacy profile, so that the system can send accurate removal requests on my behalf.

#### Acceptance Criteria

1. WHEN a user creates a privacy profile, THE System SHALL collect: full name, current address, date of birth, phone number, email, previous addresses, relatives' names, and aliases
2. WHEN privacy profile data is saved, THE System SHALL encrypt all fields using AES-256-GCM before storage
3. WHEN privacy profile data is retrieved, THE System SHALL decrypt the data for authorized display
4. THE System SHALL calculate a profile completeness score (0-100%) based on filled required fields
5. WHEN a user updates their privacy profile, THE System SHALL re-encrypt the modified data
6. WHERE a user has BASIC or PRIORITY tier, THE System SHALL support multiple privacy profiles for family members

### Requirement 4: Data Broker Database Integration

**User Story:** As a system administrator, I want to import the Eraser broker database, so that users can send removal requests to 750+ data brokers.

#### Acceptance Criteria

1. THE System SHALL import data broker information from Eraser's YAML database via Git submodule
2. WHEN importing brokers, THE System SHALL parse: broker name, category, region (US/UK/EU), contact email, removal URL, and template type
3. THE System SHALL store 750+ data brokers in the Data_Broker table
4. WHEN the Eraser database updates, THE System SHALL support re-importing to sync new brokers
5. THE System SHALL categorize brokers by type (people search, background check, marketing, etc.)

### Requirement 5: Automated Removal Request Generation

**User Story:** As a user with a complete privacy profile, I want to send removal requests to all applicable data brokers, so that my data is removed from their databases.

#### Acceptance Criteria

1. WHEN a user initiates removal requests, THE System SHALL generate personalized emails for each applicable data broker
2. THE System SHALL use GDPR templates for EU brokers, CCPA templates for California brokers, and generic templates for others
3. WHEN generating emails, THE System SHALL populate templates with data from the user's Privacy_Profile
4. THE System SHALL filter brokers by region based on user's address (US/UK/EU)
5. WHEN a user has FREE tier, THE System SHALL generate emails but not send them automatically
6. WHEN a user has BASIC or PRIORITY tier, THE System SHALL send all generated emails via AWS_SES

### Requirement 6: Batch Email Sending

**User Story:** As a BASIC or PRIORITY user, I want the system to automatically send removal requests to all brokers, so that I don't have to manually contact each one.

#### Acceptance Criteria

1. WHEN sending removal requests, THE System SHALL batch process emails to avoid rate limits
2. THE System SHALL send emails via AWS_SES with the user's email as the reply-to address
3. WHEN an email send fails, THE System SHALL retry up to 3 times with exponential backoff
4. WHEN an email send succeeds, THE System SHALL create a Removal_Record with status "sent"
5. THE System SHALL track send timestamp, broker ID, and email content hash for each removal request
6. THE System SHALL limit batch sending to 100 emails per minute to comply with AWS_SES limits

### Requirement 7: Email Response Monitoring

**User Story:** As a user, I want the system to monitor broker responses, so that I know which brokers have processed my removal request.

#### Acceptance Criteria

1. THE System SHALL monitor incoming emails via IMAP or webhook integration
2. WHEN a broker response is received, THE System SHALL match it to the corresponding Removal_Record using email threading or subject matching
3. WHEN a response cannot be matched automatically, THE System SHALL flag it for manual review
4. THE System SHALL store the full response email content and timestamp
5. THE System SHALL parse response emails within 5 minutes of receipt

### Requirement 8: Automated Response Categorization

**User Story:** As a user, I want broker responses automatically categorized, so that I know what actions I need to take.

#### Acceptance Criteria

1. WHEN a broker response is received, THE System SHALL categorize it using keyword analysis and pattern matching
2. THE System SHALL support these Response_Categories: auto_removed, needs_action, requires_id, requires_form, confirmation_link, rejected, no_data_found
3. WHEN a response indicates automatic removal, THE System SHALL update Removal_Record status to "completed"
4. WHEN a response requires user action, THE System SHALL create an entry in the Action_Queue
5. WHEN categorization confidence is below 70%, THE System SHALL flag the response for manual review
6. THE System SHALL extract actionable links and form URLs from response emails

### Requirement 9: Action Queue Management

**User Story:** As a user, I want to see all broker responses that need my attention, so that I can complete the removal process.

#### Acceptance Criteria

1. THE System SHALL display an Action_Queue with all responses requiring user intervention
2. WHEN displaying action items, THE System SHALL group by category: confirmation links, web forms, ID verification
3. WHEN a user clicks a confirmation link, THE System SHALL track the click and mark the action as completed
4. WHEN a user completes a web form, THE System SHALL provide an option to mark the action as done
5. THE System SHALL show action priority based on broker importance and response deadline
6. WHEN all actions for a broker are completed, THE System SHALL update the Removal_Record status to "completed"

### Requirement 10: Web Form Auto-Fill

**User Story:** As a user, I want the system to auto-fill broker removal forms, so that I can complete actions faster.

#### Acceptance Criteria

1. WHEN a user opens a broker removal form, THE System SHALL detect fillable fields
2. THE System SHALL populate form fields with data from the user's Privacy_Profile
3. WHEN form field names don't match exactly, THE System SHALL use fuzzy matching to identify correct fields
4. THE System SHALL support common field types: name, address, email, phone, date of birth
5. THE System SHALL require user confirmation before submitting auto-filled forms

### Requirement 11: Automated Re-Scan Scheduling

**User Story:** As a BASIC or PRIORITY user, I want automatic re-scans, so that my data stays removed from brokers over time.

#### Acceptance Criteria

1. WHEN a user has BASIC tier, THE System SHALL schedule re-scans every 90 days
2. WHEN a user has PRIORITY tier, THE System SHALL schedule re-scans every 30 days
3. WHEN a re-scan is due, THE System SHALL send removal requests only to brokers with status "completed" or "auto_removed"
4. THE System SHALL create new Removal_Records for each re-scan attempt
5. WHEN a user downgrades subscription, THE System SHALL cancel scheduled re-scans
6. THE System SHALL use cron jobs or scheduled tasks to trigger re-scans automatically

### Requirement 12: Historical Tracking

**User Story:** As a user, I want to see the history of all removal attempts, so that I can track progress over time.

#### Acceptance Criteria

1. THE System SHALL maintain all Removal_Records across multiple scans
2. WHEN displaying removal history, THE System SHALL show: broker name, request date, response date, status, and scan number
3. THE System SHALL calculate time-series data showing removal progress over weeks and months
4. WHEN a broker is contacted multiple times, THE System SHALL link all related Removal_Records
5. THE System SHALL support filtering history by date range, broker, and status

### Requirement 13: Dashboard Overview

**User Story:** As a user, I want to see a dashboard with my removal progress, so that I understand how many brokers have removed my data.

#### Acceptance Criteria

1. THE System SHALL display total broker count (750+) and removal progress percentage
2. THE System SHALL show breakdown by status: pending, sent, completed, needs_action, rejected
3. THE System SHALL display regional breakdown (US, UK, EU) with progress for each region
4. THE System SHALL show category breakdown (people search, background check, marketing, etc.)
5. THE System SHALL calculate and display estimated time to complete remaining removals
6. WHEN a user has FREE tier, THE System SHALL show preview data with upgrade prompts

### Requirement 14: Progress Visualization

**User Story:** As a user, I want to see charts and graphs of my removal progress, so that I can visualize my privacy improvement.

#### Acceptance Criteria

1. THE System SHALL display a progress chart showing removals completed over time
2. THE System SHALL show a pie chart of removal statuses
3. THE System SHALL display a bar chart comparing progress across regions
4. THE System SHALL show a category breakdown chart
5. WHEN insufficient data exists for charts, THE System SHALL display placeholder messages

### Requirement 15: Data Export

**User Story:** As a user, I want to export my removal data, so that I can keep records for my own purposes.

#### Acceptance Criteria

1. THE System SHALL support exporting removal data to CSV format
2. THE System SHALL support exporting removal data to PDF format
3. WHEN exporting, THE System SHALL include: broker name, status, request date, response date, category, region
4. THE System SHALL generate exports within 10 seconds for datasets under 1000 records
5. THE System SHALL provide a download link for generated export files

### Requirement 16: Email Notifications

**User Story:** As a user, I want to receive email notifications about important events, so that I stay informed about my removal progress.

#### Acceptance Criteria

1. WHEN a removal is confirmed, THE System SHALL send an email notification to the user
2. WHEN a broker response requires action, THE System SHALL send an email notification with action details
3. WHEN a re-scan completes, THE System SHALL send a summary email with results
4. WHEN a payment fails, THE System SHALL send an email notification with payment update instructions
5. THE System SHALL send weekly digest emails summarizing removal activity
6. WHEN a user disables email notifications, THE System SHALL respect the preference and not send emails

### Requirement 17: In-App Notifications

**User Story:** As a user, I want to see notifications within the app, so that I'm aware of important updates while using the service.

#### Acceptance Criteria

1. WHEN a broker response is received, THE System SHALL display a toast notification
2. THE System SHALL show a notification badge count on the Action_Queue menu item
3. WHEN a user views a notification, THE System SHALL mark it as read
4. THE System SHALL maintain a notification history accessible from the user menu
5. THE System SHALL auto-dismiss toast notifications after 5 seconds

### Requirement 18: Notification Preferences

**User Story:** As a user, I want to customize my notification preferences, so that I only receive notifications I care about.

#### Acceptance Criteria

1. THE System SHALL provide a notification settings page
2. WHEN a user accesses settings, THE System SHALL display toggles for: removal confirmations, action needed, re-scan complete, weekly digest
3. WHEN a user changes preferences, THE System SHALL save them immediately
4. THE System SHALL apply notification preferences to both email and in-app notifications
5. THE System SHALL default all notification types to enabled for new users

### Requirement 19: Landing Page

**User Story:** As a visitor, I want to see a compelling landing page, so that I understand the service and decide to sign up.

#### Acceptance Criteria

1. THE System SHALL display a landing page with hero section, features, pricing, and FAQ
2. THE System SHALL show key differentiators: 750+ brokers, affordable pricing, automated process, privacy-first
3. THE System SHALL display social proof elements (testimonials, trust badges)
4. THE System SHALL include clear call-to-action buttons for signup
5. THE System SHALL be mobile-responsive and load within 2 seconds

### Requirement 20: Pricing Page

**User Story:** As a visitor, I want to see detailed pricing information, so that I can choose the right subscription tier.

#### Acceptance Criteria

1. THE System SHALL display all three tiers: FREE, BASIC ($4.99/month), PRIORITY ($9.99/month)
2. WHEN displaying tiers, THE System SHALL show feature comparison table
3. THE System SHALL highlight the recommended tier (BASIC)
4. THE System SHALL display FAQ section addressing common pricing questions
5. THE System SHALL include signup buttons for each tier

### Requirement 21: How It Works Page

**User Story:** As a visitor, I want to understand the removal process, so that I know what to expect after signing up.

#### Acceptance Criteria

1. THE System SHALL display a step-by-step explanation of the removal process
2. THE System SHALL show: create profile → send requests → monitor responses → complete actions → track progress
3. THE System SHALL include visual diagrams or illustrations for each step
4. THE System SHALL explain what's automated vs. what requires user action
5. THE System SHALL display estimated timelines for each step

### Requirement 22: Privacy Policy and Terms of Service

**User Story:** As a user, I want to review the privacy policy and terms, so that I understand how my data is handled.

#### Acceptance Criteria

1. THE System SHALL provide a privacy policy page explaining data collection, storage, and usage
2. THE System SHALL provide a terms of service page outlining user rights and responsibilities
3. THE System SHALL explain encryption practices (AES-256-GCM) in the privacy policy
4. THE System SHALL include links to privacy policy and terms in the footer of all pages
5. THE System SHALL require users to accept terms during signup

### Requirement 23: Data Encryption at Rest

**User Story:** As a user, I want my personal data encrypted, so that it's protected from unauthorized access.

#### Acceptance Criteria

1. WHEN privacy profile data is saved, THE System SHALL encrypt all sensitive fields using AES-256-GCM
2. THE System SHALL use a unique encryption key per user stored securely
3. WHEN data is retrieved for display, THE System SHALL decrypt only for authorized requests
4. THE System SHALL never log or expose decrypted sensitive data in application logs
5. THE System SHALL encrypt: name, address, date of birth, phone, email, relatives, aliases

### Requirement 24: Minimal Data Storage

**User Story:** As a privacy-conscious user, I want the system to store minimal data, so that my privacy risk is reduced.

#### Acceptance Criteria

1. THE System SHALL store only data necessary for removal requests and service operation
2. THE System SHALL not store authentication credentials (delegated to Clerk)
3. THE System SHALL not store payment card details (delegated to Stripe)
4. WHEN a user deletes their account, THE System SHALL permanently delete all Privacy_Profile data within 30 days
5. THE System SHALL provide a data deletion request option in user settings

### Requirement 25: Eraser Repository Fork and Integration

**User Story:** As a system administrator, I want to fork the Eraser project as the foundation, so that we build the SaaS wrapper on top of proven open-source technology.

#### Acceptance Criteria

1. THE System SHALL be initialized by forking the Eraser repository (https://github.com/digisamroc/eraser)
2. THE System SHALL maintain the original Eraser codebase in a dedicated directory structure
3. THE System SHALL preserve Eraser's MIT license and include proper attribution
4. THE System SHALL keep Eraser's core removal logic intact and extend it with SaaS features
5. WHEN Eraser upstream updates, THE System SHALL support merging updates from the original repository

### Requirement 26: Eraser Broker Database Integration

**User Story:** As a system administrator, I want to use Eraser's broker database, so that users can target 750+ data brokers without manual data entry.

#### Acceptance Criteria

1. THE System SHALL import data broker information from Eraser's YAML database files
2. WHEN importing brokers, THE System SHALL parse: broker name, category, region (US/UK/EU), contact email, removal URL, and template type
3. THE System SHALL store all 750+ data brokers in the Data_Broker table
4. THE System SHALL maintain a sync mechanism to update brokers when Eraser's database changes
5. THE System SHALL categorize brokers by type (people search, background check, marketing, etc.) as defined in Eraser

### Requirement 27: Eraser Email Template Integration

**User Story:** As a developer, I want to use Eraser's email templates, so that removal requests follow proven GDPR/CCPA formats.

#### Acceptance Criteria

1. THE System SHALL use Eraser's GDPR email templates for EU brokers
2. THE System SHALL use Eraser's CCPA email templates for California brokers
3. THE System SHALL use Eraser's generic email templates for other US brokers
4. WHEN generating removal emails, THE System SHALL populate Eraser templates with user's Privacy_Profile data
5. THE System SHALL preserve Eraser's template structure while adding personalization variables

### Requirement 28: SaaS Wrapper Architecture

**User Story:** As a developer, I want a clear separation between Eraser core and SaaS features, so that the codebase is maintainable and upgradeable.

#### Acceptance Criteria

1. THE System SHALL organize code with Eraser core in one directory and SaaS features in another
2. THE System SHALL create adapter layers to interface between Eraser's removal logic and SaaS features
3. THE System SHALL add SaaS features (auth, payments, dashboard, monitoring) without modifying Eraser core files
4. THE System SHALL document which components are from Eraser vs. custom SaaS additions
5. THE System SHALL use dependency injection or similar patterns to extend Eraser functionality

### Requirement 29: Database Schema Implementation

**User Story:** As a developer, I want a comprehensive database schema, so that all application data is properly structured and related.

#### Acceptance Criteria

1. THE System SHALL implement a User table with: id, clerk_user_id, email, subscription_tier, subscription_status, created_at, updated_at
2. THE System SHALL implement a PrivacyProfile table with: id, user_id, encrypted_data, completeness_score, created_at, updated_at
3. THE System SHALL implement a DataBroker table with: id, name, category, region, contact_email, removal_url, template_type
4. THE System SHALL implement a BrokerRemovalRecord table with: id, user_id, broker_id, status, request_sent_at, response_received_at, response_category, scan_number
5. THE System SHALL implement a UserNotification table with: id, user_id, type, title, message, read, created_at
6. THE System SHALL implement a ScheduledJob table with: id, user_id, job_type, scheduled_for, status, created_at
7. THE System SHALL use Prisma ORM with PostgreSQL 15+ as the database

### Requirement 30: API Rate Limiting

**User Story:** As a system administrator, I want API rate limiting, so that the service remains stable under high load.

#### Acceptance Criteria

1. THE System SHALL limit API requests to 100 requests per minute per user
2. WHEN rate limit is exceeded, THE System SHALL return HTTP 429 status code
3. THE System SHALL include rate limit headers in API responses
4. THE System SHALL exempt webhook endpoints from rate limiting
5. THE System SHALL use Redis or in-memory cache for rate limit tracking

### Requirement 31: Error Handling and Logging

**User Story:** As a developer, I want comprehensive error handling, so that issues can be diagnosed and resolved quickly.

#### Acceptance Criteria

1. WHEN an error occurs, THE System SHALL log the error with timestamp, user ID, and stack trace
2. THE System SHALL display user-friendly error messages without exposing sensitive details
3. WHEN a critical error occurs, THE System SHALL send alerts to administrators
4. THE System SHALL log all email send attempts and responses
5. THE System SHALL implement retry logic for transient failures (network, rate limits)

### Requirement 32: Performance Optimization

**User Story:** As a user, I want fast page loads and responsive interactions, so that the application feels smooth and professional.

#### Acceptance Criteria

1. THE System SHALL load the dashboard within 2 seconds on a standard broadband connection
2. THE System SHALL use database indexing on frequently queried fields (user_id, broker_id, status)
3. THE System SHALL implement pagination for lists exceeding 50 items
4. THE System SHALL cache static content and API responses where appropriate
5. THE System SHALL lazy-load images and non-critical components

### Requirement 33: Mobile Responsiveness

**User Story:** As a mobile user, I want the application to work well on my phone, so that I can manage removals on the go.

#### Acceptance Criteria

1. THE System SHALL display correctly on screen sizes from 320px to 2560px width
2. THE System SHALL use responsive navigation (hamburger menu on mobile)
3. THE System SHALL ensure touch targets are at least 44x44 pixels
4. THE System SHALL optimize forms for mobile input (appropriate keyboard types)
5. THE System SHALL test on iOS Safari, Android Chrome, and mobile Firefox
