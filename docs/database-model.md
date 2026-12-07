# Database Model and Implementation

## 1. Overview

The FIU Student Health Resource Hub uses MongoDB Atlas to store and manage publicly available health, mental health, wellness, and support resource information.

The database implementation builds upon the existing resource dataset and adapts it to the current application architecture. A representative dataset of 24 resources was prepared and successfully integrated with the existing backend and frontend.

## 2. Database Environment

| Component | Implementation |
|---|---|
| Database Technology | MongoDB |
| Database Hosting | MongoDB Atlas |
| Development Database | healthcare_fiu_team |
| Collection | resources |
| Sample Dataset Size | 24 documents |
| Backend | Node.js and Express |
| Frontend | React and TypeScript |
| Seed File | data/resources.seed.json |
| Seed Script | scripts/seed-resources.js |

A separate development database was created to preserve the original database and prevent unintended changes during migration and testing.

The development database is not designated as the production database.

## 3. Collection Structure

### 3.1 Resources Collection

The resources collection stores individual resource documents containing descriptions, classifications, services, contact information, and intended audiences.

Each document represents one resource available to members of the FIU community.

MongoDB automatically assigns an internal ObjectId to each document. An additional numeric id field is used by the application to identify and retrieve individual resources.

## 4. Resource Document Schema

| Field | Data Type | Requirement | Description |
|---|---|---|---|
| _id | ObjectId | Automatic | MongoDB document identifier. |
| id | Number | Required | Unique application-level resource identifier. |
| title | String | Required | Official resource name. |
| type | String | Required | Primary resource classification. |
| category | String | Required | Additional resource classification. |
| blurb | String | Required | Resource description. |
| location | String | Required | Resource location or service delivery information. |
| availability | String | Required | General availability information. |
| hours | String | Optional | Operating hours. |
| icon | String | Required | Interface icon identifier. |
| tint | String | Required | Interface color classification. |
| services | Array of Strings | Required | Services offered by the resource. |
| website | String | Required | Official resource website. |
| phone | String | Required Field | Contact telephone number or an empty string when unavailable. |
| keywords | Array of Strings | Recommended | Searchable resource terms. |
| audience | Array of Strings | Recommended | Intended resource audiences. |
| isActive | Boolean | Required for Public Display | Indicates whether the resource is active. |
| lastReviewed | String or Null | Optional | Most recent resource review date. |
| viewCount | Number | Optional | Recorded resource views. |
| searchCount | Number | Optional | Recorded resource search interactions. |

These field definitions reflect the existing application model and the intended data entry conventions.

Required fields are currently application-level requirements. Database-level schema validation has not been confirmed.

## 5. Resource Classifications

### 5.1 Primary Resource Types

The dataset uses four primary resource types:

- Mental health
- Physical health
- Safety & support
- Wellbeing

These classifications correspond to the existing frontend filtering options.

### 5.2 Audience Classification

Resources may be intended for one or more of the following audiences:

- students
- faculty
- staff

Audience information is stored as an array to allow a single resource to serve multiple groups without requiring duplicate documents.

### 5.3 Interface Attributes

The icon and tint fields support compatibility with the existing frontend.

Supported tint values include:

- lavender
- mint
- peach
- blue

Icon values must correspond to the icon identifiers supported by the application.

## 6. Data Relationships

The database uses an embedded document structure.

Resource classifications, services, keywords, and audiences are stored directly within individual resource documents.

The logical relationships include:

| Relationship | Cardinality | Implementation |
|---|---|---|
| Resource Type to Resource | One-to-many | Embedded type field |
| Category to Resource | One-to-many | Embedded category field |
| Audience to Resource | Many-to-many | Embedded audience array |
| Resource to Services | One-to-many | Embedded services array |
| Resource to Keywords | One-to-many | Embedded keywords array |

Separate collections for categories, audiences, services, and keywords are not required for the current resource directory.

This approach reduces database complexity and allows resource information to be retrieved within a single document.

## 7. Sample Dataset

The development database contains 24 representative FIU health and support resources.

Examples include:

- Counseling and Psychological Services
- Student Health Clinics
- Victim Empowerment Program
- Healthy Living Program
- Student Food Pantry
- Disability Resource Center
- Office of Employee Assistance
- Employee Wellness
- Student Health Insurance
- Campus Recreation and Fitness Centers
- Emergency Aid Program
- Fostering Panther Pride

The dataset provides representative coverage of physical health, mental health, wellness, accessibility, financial assistance, and other support services.

The dataset is not intended to represent a complete catalog of all available FIU resources.

## 8. Dataset Migration

The original resource dataset was adapted to match the existing team application model.

The migration process included:

1. Reviewing the original MongoDB resource collection.
2. Exporting the original 24 resource documents.
3. Reviewing the existing team seed dataset.
4. Identifying overlapping resources to prevent duplication.
5. Adapting resource attributes to the existing application schema.
6. Assigning numeric application-level resource identifiers.
7. Standardizing primary resource classifications.
8. Preserving relevant resource descriptions, services, and audience information.
9. Updating the existing resources.seed.json file.
10. Creating and populating a separate MongoDB development database.
11. Verifying database retrieval and application compatibility.

The original database was preserved throughout the migration process.

## 9. Database Seeding

The existing seed script is located at:

scripts/seed-resources.js

The seed dataset is located at:

data/resources.seed.json

The database connection is configured using environment variables.

Required database configuration:

- MONGODB_URI
- MONGODB_DATABASE

The development database was configured as:

MONGODB_DATABASE=healthcare_fiu_team

To populate the configured database, execute:

    npm run seed

For Windows PowerShell environments where npm.ps1 execution is restricted, execute:

    npm.cmd run seed

The existing seed script uses the application-level resource id to identify records and insert resources that do not already exist.

This approach prevents repeated sequential seeding from inserting another copy of an existing resource with the same id.

The seed script does not overwrite existing resource documents. Changes to existing records require a separate update operation.

## 10. Database Verification

The implemented database was tested using MongoDB Atlas and the existing application.

| Verification Test | Result |
|---|---|
| Database connection | Passed |
| Total resource count | Passed - 24 documents |
| Mental health resource filtering | Passed - 3 documents |
| Individual resource retrieval | Passed |
| Keyword-based retrieval | Passed |
| Audience-based retrieval | Passed |
| Backend API resource retrieval | Passed |
| Frontend resource display | Passed - 24 resources |
| Frontend category filtering | Passed |
| Frontend search functionality | Passed |
| Individual resource details | Passed |

The backend successfully connected to MongoDB Atlas and returned resource information through the existing API.

The frontend successfully displayed the expanded dataset and communicated with the backend through a successful HTTP 200 response.

Detailed query examples are provided separately in database-queries.md.

## 11. Security and Data Integrity

The database implementation follows these principles:

- Database connection credentials are stored in a local .env file.
- The .env file is excluded from Git version control.
- The repository contains a seed dataset rather than database credentials.
- Resources use consistent application-level identifiers.
- Resource classifications follow the existing application conventions.
- Only publicly available resource information is intended to be stored.
- Sensitive medical records and personal health information are not collected.
- Inactive resources are excluded from public resource retrieval.

The database implementation does not introduce individual user accounts or store personal medical information.

## 12. Current Limitations and Future Improvements

The following limitations and potential improvements have been identified:

- The dataset contains representative resources rather than a complete FIU resource catalog.
- Resource contact information should undergo additional verification against official FIU sources.
- Missing contact information should be updated when verified information becomes available.
- The current frontend model does not include a dedicated email field.
- The frontend resource directory requires further review to ensure faculty and staff resources are presented appropriately.
- Related resource relationships have not been implemented in the current dataset.
- Database-level schema validation and a unique index on the application-level id should be considered.
- The existing seed script does not update previously inserted resource documents.
- Automated resource review reminders have not been implemented as part of this database migration.
- The final database model remains subject to project team review and approval.

These limitations do not prevent the current dataset from supporting the verified resource retrieval and application functionality.

## 13. Conclusion

The MongoDB database implementation provides a functional foundation for the FIU Student Health Resource Hub.

The expanded dataset of 24 resources was successfully migrated, organized, seeded, and tested with the existing application.

The implementation maintains compatibility with the team's current architecture while providing a foundation for future resource expansion and administrative maintenance.
