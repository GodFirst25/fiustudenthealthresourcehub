# Database Requirements and Data Entities

## 1. Introduction

The FIU Student Health Resource Hub requires a centralized database to store and manage information about health, mental health, wellness, and support resources available to the FIU community.

The purpose of this document is to define the database requirements, identify the necessary data entities, establish their attributes and relationships, and recommend an appropriate database technology.

## 2. Database Requirements

The database should support the following requirements:

- Store information about FIU health and support resources.
- Organize resources into appropriate categories.
- Support resource retrieval by unique identifier.
- Support filtering by resource type, category, and intended audience.
- Support keyword-based resource searches.
- Store resource descriptions, services, and contact information.
- Identify whether a resource is active or inactive.
- Support administrative updates to resource information.
- Store the date when resource information was last reviewed.
- Allow additional resources to be added as the application expands.
- Maintain consistent and accurate resource information.
- Avoid storing sensitive personal or medical information.

## 3. Data Entities

### 3.1 Resource Entity

The Resource entity represents an individual health, wellness, or support service available to the FIU community.

| Attribute | Data Type | Requirement | Description |
|---|---|---|---|
| id | Number | Required | Unique application-level resource identifier. |
| title | String | Required | Official name of the resource. |
| type | String | Required | Primary resource classification. |
| category | String | Required | More specific resource classification. |
| blurb | String | Required | Description of the resource. |
| location | String | Required | Physical location or service delivery information. |
| availability | String | Required | General availability or appointment information. |
| hours | String | Optional | Operating hours. |
| services | Array of Strings | Required | Services provided by the resource. |
| website | String | Required | Official resource website. |
| phone | String | Required Field | Contact telephone number, which may be empty when unavailable. |
| keywords | Array of Strings | Recommended | Terms used to support resource searches. |
| audience | Array of Strings | Recommended | Intended users of the resource. |
| icon | String | Required | Icon used to represent the resource in the interface. |
| tint | String | Required | Color classification used in the interface. |
| isActive | Boolean | Required | Indicates whether the resource should be displayed. |
| lastReviewed | Date/String | Optional | Date when the resource information was last reviewed. |
| viewCount | Number | Optional | Number of recorded resource views. |
| searchCount | Number | Optional | Number of recorded resource search interactions. |

The required fields reflect the existing application structure and the operational needs of the resource directory.

### 3.2 Category Entity

Categories are used to organize resources and improve navigation throughout the application.

The primary resource types are:

- Mental health
- Physical health
- Safety & support
- Wellbeing

Each resource belongs to one primary resource type and contains a category field for additional classification.

A separate Category collection is not currently necessary because category information can be stored directly within each Resource document. This reduces database complexity and eliminates unnecessary relationships between collections.

A separate Category collection may be introduced in the future if administrators require independent category management.

### 3.3 Audience Classification

Audience information identifies the members of the FIU community for whom a resource is intended.

Supported audience classifications include:

- Students
- Faculty
- Staff

A resource may serve multiple audiences. Therefore, audience information is represented using an array of strings within each Resource document.

A separate Audience collection is not required for the current application.

### 3.4 Resource Issue Entity

The Resource Issue entity supports the administrative process of identifying and addressing inaccurate or outdated resource information.

Proposed attributes include:

| Attribute | Data Type | Requirement | Description |
|---|---|---|---|
| issueId | Identifier | Required | Unique identifier for the reported issue. |
| resourceId | Number | Required | Identifier of the associated resource. |
| description | String | Required | Description of the identified issue. |
| status | String | Required | Current status of the issue. |
| reportedAt | Date | Required | Date when the issue was identified. |
| notifiedAt | Date | Optional | Date when the responsible department was notified. |
| resolvedAt | Date | Optional | Date when the issue was resolved. |

These attributes represent proposed requirements for administrative issue tracking. Exact field names and implementation details should be coordinated with the existing backend.

## 4. Data Relationships

The following logical relationships are identified:

| Entity | Related Entity | Relationship |
|---|---|---|
| Resource Type | Resource | One-to-many |
| Category | Resource | One-to-many |
| Audience | Resource | Many-to-many |
| Resource | Resource Issue | One-to-many |

Resource types, categories, and audiences can be represented directly within Resource documents rather than through separate collections.

Resource issues may be stored in a separate collection and associated with resources through their unique resource identifiers.

## 5. Additional Data Requirements

The following attributes may be considered for future expansion:

- Contact email address.
- Eligibility requirements.
- Accessibility information.
- Appointment scheduling links.
- Related resource identifiers.
- Resource creation and modification timestamps.

These attributes are not mandatory for the current implementation and should be introduced when supported by approved application requirements.

## 6. Evaluation of Additional Entities

### User Accounts

A User collection is not currently required because the resource directory provides access to publicly available information without requiring individual user accounts.

### Favorites

A Favorites collection is not required for the current scope. It may be considered if personalized resource bookmarking is introduced.

### Search History

Individual search histories are not required. Aggregate search counts can support basic resource usage analysis without storing personally identifiable search information.

### Feedback

A separate Feedback collection may be considered if the application introduces a dedicated user feedback feature.

### Administrators

Administrative functionality is required for resource maintenance. However, a dedicated Administrator collection is not necessary unless individual administrator accounts and role-based authentication are introduced.

## 7. Database Technology Recommendation

MongoDB is recommended as the database technology for the FIU Student Health Resource Hub.

MongoDB is a NoSQL document-oriented database that stores information in flexible, JSON-like documents.

The following characteristics make MongoDB suitable for this application:

- Flexible document structure supports resources with different attributes.
- Arrays allow multiple services, keywords, and audiences to be stored within individual documents.
- Resource information can be retrieved without complex relational joins.
- Additional attributes can be introduced as application requirements evolve.
- MongoDB integrates with the existing Node.js and Express backend.
- MongoDB Atlas provides cloud-based database hosting and management capabilities.

The document-oriented approach is appropriate because most resource information can be stored and retrieved as a single document.

## 8. Data Integrity and Security Requirements

The database should follow these guidelines:

- Each resource must have a unique application-level identifier.
- Resource classifications should use consistent naming conventions.
- Required attributes should be present in every resource document.
- Optional information should not be fabricated when unavailable.
- Contact information should be verified against official FIU sources.
- Inactive resources should be excluded from public resource listings.
- Database credentials must be stored in environment variables.
- Database credentials must not be committed to GitHub.
- Administrative database operations should be restricted to authorized users.
- Sensitive medical information and personal health records should not be collected.

## 9. Scope and Limitations

The current database scope focuses on storing and retrieving publicly available FIU health and support resource information.

Separate collections for categories, audiences, user accounts, favorites, and individual search histories are not required for the current implementation.

Related resource functionality, automated review reminders, and additional resource attributes may be considered in future development.

The proposed requirements should be reviewed by the project team before additional database functionality is implemented.

## 10. Conclusion

The proposed database requirements establish a structured foundation for the FIU Student Health Resource Hub. MongoDB provides the flexibility necessary to organize resource information while supporting retrieval, filtering, searching, and administrative maintenance.

The recommended approach prioritizes consistency, maintainability, scalability, and compatibility with the existing application architecture.