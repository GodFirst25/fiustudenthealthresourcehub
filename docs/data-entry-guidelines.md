# Database Data Entry and Maintenance Guidelines

## 1. Purpose

This document establishes guidelines for entering, updating, and maintaining resource information within the FIU Student Health Resource Hub MongoDB database.

The purpose of these guidelines is to maintain data accuracy, consistency, reliability, and compatibility with the existing application.

All team members responsible for database maintenance should follow these guidelines.

## 2. Data Collection

Resource information should be collected from reliable and publicly available sources.

Preferred sources include:

- Official FIU websites.
- Official FIU department directories.
- University health and wellness service websites.
- Official department contact information.
- Information confirmed directly by the responsible department.

Information obtained from unofficial sources should be verified before being added to the database.

Personal medical information, confidential records, and private student information must not be collected.

## 3. Required Resource Fields

Each resource document should contain the following fields:

| Field | Data Type | Data Entry Requirement |
|---|---|---|
| id | Number | Assign a unique positive integer. |
| title | String | Use the official resource name. |
| type | String | Select an approved primary resource type. |
| category | String | Use a consistent resource classification. |
| blurb | String | Provide a clear and accurate description. |
| location | String | Provide verified location or service delivery information. |
| availability | String | Describe verified availability or appointment information. |
| icon | String | Select a supported application icon. |
| tint | String | Select a supported application color. |
| services | Array of Strings | List the services provided. |
| website | String | Provide the official resource website. |
| phone | String | Provide a verified phone number or an empty string. |
| isActive | Boolean | Indicate whether the resource is active. |

These fields should be maintained to ensure compatibility with the existing application.

## 4. Recommended and Optional Fields

| Field | Data Type | Data Entry Requirement |
|---|---|---|
| keywords | Array of Strings | Include relevant search terms. |
| audience | Array of Strings | Identify the intended resource audiences. |
| hours | String | Include verified operating hours when available. |
| lastReviewed | String or Null | Record the most recent completed review date. |
| viewCount | Number | Maintain through application tracking. |
| searchCount | Number | Maintain through application tracking. |

Although keywords and audience are optional in the existing TypeScript model, they should be included whenever possible to support searching and filtering.

Usage counters should not be manually increased or modified without a valid administrative reason.

## 5. Resource Identifier Guidelines

Each resource must have a unique numeric application-level identifier.

When adding a resource:

1. Review existing resource identifiers.
2. Select an unused positive integer.
3. Confirm that the identifier does not already exist.
4. Preserve existing identifiers when updating resources.

MongoDB automatically generates the internal _id field. This field should not be manually assigned during normal resource creation.

Existing resource identifiers should not be changed unnecessarily because other application functionality may depend on them.

## 6. Resource Classification Guidelines

### 6.1 Primary Resource Types

Only the following primary type values should be used:

- Mental health
- Physical health
- Safety & support
- Wellbeing

Capitalization and spacing must remain consistent with the existing application.

New primary resource types should not be introduced without coordinating changes with the development team.

### 6.2 Categories

The category field provides an additional resource classification.

Existing category values should be reviewed before introducing new classifications.

Similar resources should use consistent category names to avoid unnecessary duplication and inconsistent filtering.

### 6.3 Audience Values

The following audience values should be used:

- students
- faculty
- staff

Audience values must be lowercase and stored within an array.

Example:

```json
"audience": ["students", "faculty", "staff"]
```

Only audiences eligible to access the resource should be included.

## 7. Naming and Description Guidelines

Resource titles should:

- Use official department or program names.
- Maintain consistent capitalization.
- Avoid unnecessary abbreviations.
- Avoid duplicate or misleading names.

Resource descriptions should:

- Clearly explain the purpose of the resource.
- Identify the services provided.
- Use concise and professional language.
- Avoid unsupported claims.
- Avoid outdated or unverified information.

## 8. Contact Information Guidelines

Contact information should be verified against official FIU sources before being entered or updated.

### 8.1 Telephone Numbers

Telephone numbers should use a consistent format.

Example:

```text
305-555-0100
```

If a telephone number is unavailable or cannot be verified, the phone field should contain an empty string.

Telephone numbers must not be fabricated.

### 8.2 Website Addresses

Website addresses should:

- Direct users to the official resource website.
- Use HTTPS whenever available.
- Be checked for broken or outdated links.
- Direct users to the most relevant department or service page.

### 8.3 Email Addresses

The current frontend resource model does not include a dedicated email field.

Email support should be coordinated with the development team before introducing it as a standard application field.

Any email addresses added in future development must be verified against official sources.

## 9. Missing Information

Unavailable information should not be fabricated.

The following conventions are recommended:

| Field | Missing Information Convention |
|---|---|
| phone | Empty string |
| hours | Omit the optional field |
| location | Use a descriptive statement indicating that location information should be confirmed through the official website. |
| availability | Check official website |
| lastReviewed | Null or omit the optional field if no review has been completed. |
| services | Include only verified services. |
| website | Obtain an official website before publishing the resource. |

Required application fields should remain present even when an appropriate missing-information convention is necessary.

Placeholder values should not be presented as verified information.

## 10. Keyword Guidelines

Keywords should support resource discovery through the application search functionality.

Keywords should:

- Be relevant to the resource.
- Use lowercase text where practical.
- Include commonly searched terms.
- Avoid unnecessary repetition.
- Include relevant abbreviations when appropriate.

Example:

```json
"keywords": [
  "counseling",
  "mental health",
  "therapy",
  "student support"
]
```

Keywords should accurately reflect the services offered.

## 11. Interface Compatibility

The icon and tint fields must remain compatible with the existing frontend.

Supported tint values include:

- lavender
- mint
- peach
- blue

Supported icon values include:

- arrow
- calendar
- chat
- chevron
- clock
- heart
- location
- menu
- phone
- search
- shield
- spark
- user
- x

New icon or tint values should not be introduced without corresponding frontend support.

## 12. Example Resource Document

The following is an illustrative resource document demonstrating the expected structure.

The example contains fictional contact information and must not be inserted into the active resource directory.

```json
{
  "id": 999,
  "title": "Example Health Resource",
  "type": "Physical health",
  "category": "Health services",
  "blurb": "An example resource demonstrating the database structure.",
  "location": "Check official website",
  "availability": "Check official website",
  "icon": "heart",
  "tint": "mint",
  "services": [
    "Example health service"
  ],
  "website": "https://example.org",
  "phone": "",
  "keywords": [
    "health",
    "support"
  ],
  "audience": [
    "students"
  ],
  "isActive": false
}
```

The example is intentionally marked inactive to prevent it from being treated as an available public resource.

## 13. Preventing Duplicate Resources

Before adding a resource:

1. Search the database using the official resource name.
2. Review similar resource titles.
3. Compare website addresses and contact information.
4. Confirm that the application-level identifier is unused.
5. Determine whether an existing resource should be updated instead.

Duplicate documents should not be created simply because a resource serves multiple audiences.

Multiple audiences should be represented within the audience array.

## 14. Updating Existing Resources

When resource information changes:

1. Locate the existing resource using its unique identifier.
2. Verify the updated information against an official source.
3. Update the affected fields.
4. Preserve the existing resource identifier.
5. Record the review date when a review has been completed.
6. Verify that the updated information displays correctly.
7. Update the repository seed dataset when appropriate.

The existing seed script inserts missing resources but does not overwrite existing documents.

Therefore, updating the seed file alone will not automatically update previously inserted MongoDB records.

Existing database records must be updated through an appropriate authorized administrative operation.

## 15. Outdated and Inactive Resources

Resource information should be reviewed periodically to identify:

- Broken website links.
- Incorrect telephone numbers.
- Changes in operating hours.
- Changes in service availability.
- Changes in eligibility requirements.
- Discontinued programs.

When a resource is confirmed to be unavailable or discontinued, its isActive field should be set to false.

Example:

```json
"isActive": false
```

Deactivating a resource allows its information to be retained without displaying it in the public directory.

If information cannot be verified, the responsible department should be contacted through the appropriate administrative process.

The current database migration does not introduce automated review reminders. Review scheduling and notification responsibilities should be coordinated with the project team.

## 16. Resource Review and Maintenance Responsibilities

Authorized administrators or designated team members should be responsible for maintaining resource information.

Recommended responsibilities include:

- Reviewing resource information periodically.
- Verifying information against official sources.
- Updating inaccurate or outdated records.
- Recording completed review dates.
- Reporting unresolved resource information issues.
- Contacting responsible departments when clarification is required.
- Confirming that database changes remain compatible with the application.

These responsibilities represent recommended maintenance procedures and do not imply that every administrative feature has been implemented.

## 17. Database Security Guidelines

All team members should follow these security practices:

- Store database credentials in environment variables.
- Never commit the .env file to GitHub.
- Never include database passwords in documentation.
- Restrict database access to authorized team members.
- Use development databases for testing.
- Avoid unauthorized changes to shared or production databases.
- Review changes before committing them to the repository.
- Do not store sensitive personal or medical information.

Database connection information should only be shared through approved secure methods.

## 18. Data Quality Checklist

Before adding or updating a resource, confirm the following:

- [ ] The resource identifier is unique.
- [ ] The official resource title is correct.
- [ ] The primary resource type is valid.
- [ ] The category is consistent with existing classifications.
- [ ] The description accurately represents the resource.
- [ ] The website is official and functional.
- [ ] Contact information has been verified or marked unavailable.
- [ ] Services are accurately represented.
- [ ] Keywords are relevant.
- [ ] Audience values are correct.
- [ ] Icon and tint values are supported.
- [ ] The active status is appropriate.
- [ ] No duplicate resource exists.
- [ ] No sensitive personal information is included.
- [ ] The resource displays correctly within the application.

## 19. Conclusion

Following consistent data entry and maintenance guidelines helps ensure that the FIU Student Health Resource Hub provides reliable, organized, and accessible resource information.

These guidelines support database integrity, application compatibility, and long-term maintainability while allowing the dataset to expand as additional resources are identified.
