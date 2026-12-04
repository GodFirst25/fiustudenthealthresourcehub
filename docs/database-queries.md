# Database Queries and Verification

## 1. Overview

This document provides example MongoDB queries and verification results for the FIU Student Health Resource Hub database implementation.

The purpose of these queries is to verify that resource information can be successfully retrieved, filtered, and accessed by the existing application.

## 2. Testing Environment

| Component | Configuration |
|---|---|
| Database Platform | MongoDB Atlas |
| Database Name | healthcare_fiu_team |
| Collection Name | resources |
| Dataset Size | 24 documents |
| Database Testing Tool | MongoDB Atlas Data Explorer |
| Backend Server | http://localhost:3000 |
| Frontend Server | http://localhost:5173 |
| Testing Method | Manual functional verification |

## 3. Executing Database Queries

To reproduce the database queries:

1. Sign in to MongoDB Atlas.
2. Open the appropriate database cluster.
3. Navigate to Data Explorer.
4. Select the healthcare_fiu_team database or the configured development database.
5. Select the resources collection.
6. Enter the desired query into the Filter field.
7. Execute the query and review the returned documents.

The following queries are read-only operations and do not modify the database.

## 4. Database Query Examples

### 4.1 Retrieve All Resources

Purpose:

Verify that the complete sample dataset was successfully inserted into the database.

MongoDB Atlas filter:

```json
{}
```

MongoDB shell equivalent:

```javascript
db.resources.find({})
```

Expected Result:

All 24 resource documents are returned.

Actual Result:

24 resource documents were present in the development database.

Status: Passed.

### 4.2 Retrieve Resources by Primary Type

Purpose:

Verify that active resources can be retrieved according to their primary resource classification.

MongoDB Atlas filter:

```json
{
  "type": "Mental health",
  "isActive": true
}
```

MongoDB shell equivalent:

```javascript
db.resources.find({
  type: "Mental health",
  isActive: true
})
```

Expected Result:

Only active resources classified as Mental health are returned.

Actual Result:

3 matching resource documents were returned.

Status: Passed.

### 4.3 Retrieve an Individual Resource

Purpose:

Verify that a specific resource can be retrieved using its application-level identifier.

MongoDB Atlas filter:

```json
{
  "id": 1
}
```

MongoDB shell equivalent:

```javascript
db.resources.findOne({
  id: 1
})
```

Expected Result:

One resource document with an id of 1 is returned.

Actual Result:

The Counseling and Psychological Services resource was successfully retrieved.

Status: Passed.

### 4.4 Retrieve Resources by Keyword

Purpose:

Verify that resources can be retrieved using keywords stored within the resource document.

MongoDB Atlas filter:

```json
{
  "keywords": "counseling",
  "isActive": true
}
```

MongoDB shell equivalent:

```javascript
db.resources.find({
  keywords: "counseling",
  isActive: true
})
```

Expected Result:

Active resources containing counseling within their keywords array are returned.

Actual Result:

Matching resources were successfully retrieved. The exact number of returned documents was not recorded.

Status: Passed.

This query demonstrates exact keyword matching within a MongoDB array.

### 4.5 Retrieve Resources by Audience

Purpose:

Verify that resources can be retrieved according to their intended audience.

MongoDB Atlas filter:

```json
{
  "audience": "faculty",
  "isActive": true
}
```

MongoDB shell equivalent:

```javascript
db.resources.find({
  audience: "faculty",
  isActive: true
})
```

Expected Result:

Only active resources intended for faculty members are returned.

Actual Result:

Matching faculty resources were successfully retrieved. The exact number of returned documents was not recorded.

Status: Passed.

## 5. Additional Recommended Queries

The following queries provide additional examples for future database verification. These specific queries were not executed during the initial verification process.

### 5.1 Retrieve All Active Resources

```json
{
  "isActive": true
}
```

This query retrieves resources that are available for public display.

### 5.2 Retrieve Resources by Category

```json
{
  "category": "Mental health",
  "isActive": true
}
```

This query demonstrates filtering using the category field rather than the primary type field. The category value must correspond to a value stored in the dataset.

### 5.3 Retrieve Resources for Students

```json
{
  "audience": "students",
  "isActive": true
}
```

This query retrieves active resources intended for students.

### 5.4 Retrieve Resources for Staff

```json
{
  "audience": "staff",
  "isActive": true
}
```

This query retrieves active resources intended for staff members.

### 5.5 Retrieve Resources by Partial Title

```json
{
  "title": {
    "$regex": "health",
    "$options": "i"
  },
  "isActive": true
}
```

This query retrieves active resources containing the word health within their titles, regardless of capitalization.

### 5.6 Retrieve Resources with Missing Phone Information

```json
{
  "$or": [
    { "phone": "" },
    { "phone": null },
    { "phone": { "$exists": false } }
  ]
}
```

This query assists administrators in identifying resource documents that may require additional contact information.

### 5.7 Identify Duplicate Resource Identifiers

MongoDB aggregation pipeline:

```javascript
db.resources.aggregate([
  {
    $group: {
      _id: "$id",
      count: { $sum: 1 }
    }
  },
  {
    $match: {
      count: { $gt: 1 }
    }
  }
])
```

Expected Result:

An empty result indicates that no duplicate application-level resource identifiers were found.

This query can be used during future data consistency reviews.

## 6. Backend API Verification

### 6.1 Database Connection

The backend server was launched using:

```bash
npm run server
```

For Windows PowerShell environments where npm.ps1 execution is restricted:

```powershell
npm.cmd run server
```

The backend successfully established a connection to MongoDB and started on port 3000.

Observed terminal output:

```text
Connected to MongoDB successfully!
Server is running at http://localhost:3000
```

Status: Passed.

### 6.2 Resource API Retrieval

Endpoint:

```text
GET http://localhost:3000/api/resources
```

Purpose:

Verify that the backend can retrieve resource information from the configured MongoDB database.

Expected Result:

The API returns resource information in JSON format.

Actual Result:

The endpoint successfully returned the expanded resource dataset, including resources that were not present in the original four-record team seed file.

Status: Passed.

## 7. Frontend Integration Verification

The frontend was launched using:

```bash
npm run dev
```

For Windows PowerShell environments where npm.ps1 execution is restricted:

```powershell
npm.cmd run dev
```

The application was accessed at:

```text
http://localhost:5173/
```

### 7.1 Resource Directory

Expected Result:

The resource directory displays the expanded dataset.

Actual Result:

The application displayed 24 resources.

Status: Passed.

### 7.2 API Communication

Browser developer tools were used to inspect network requests between the frontend and backend.

Expected Result:

The resource API request completes successfully.

Actual Result:

The resources request returned HTTP status 200.

Status: Passed.

### 7.3 Category Filtering

Test Input:

Mental health

Expected Result:

The frontend displays the three resources belonging to the Mental health classification.

Actual Result:

The category filter operated successfully.

Status: Passed.

### 7.4 Search Functionality

Test Input:

disability

Expected Result:

The search results include the FIU Disability Resource Center.

Actual Result:

The expected resource was successfully located.

Status: Passed.

### 7.5 Individual Resource Details

Test Input:

Open the FIU Disability Resource Center resource details page.

Expected Result:

The application displays the selected resource and its available information.

Actual Result:

The resource details page opened successfully.

Status: Passed.

## 8. Verification Summary

| Test ID | Verification Test | Expected Result | Status |
|---|---|---|---|
| DB-01 | Retrieve all resources | 24 documents | Passed |
| DB-02 | Filter by primary type | 3 mental health resources | Passed |
| DB-03 | Retrieve individual resource | One matching resource | Passed |
| DB-04 | Retrieve resources by keyword | Matching counseling resources | Passed |
| DB-05 | Retrieve resources by audience | Matching faculty resources | Passed |
| API-01 | Establish database connection | Successful connection | Passed |
| API-02 | Retrieve resources through API | JSON resource data | Passed |
| UI-01 | Display resource directory | 24 resources displayed | Passed |
| UI-02 | Verify API communication | HTTP 200 response | Passed |
| UI-03 | Filter resources | Mental health resources displayed | Passed |
| UI-04 | Search resources | Disability Resource Center located | Passed |
| UI-05 | Open resource details | Resource details page displayed | Passed |

Total Executed Tests: 12

Passed Tests: 12

Failed Tests: 0

## 9. Verification Limitations

The verification process focused on basic database retrieval and compatibility with the existing application.

The following areas require additional verification or future development:

- Exact result counts for keyword and audience queries.
- Independent verification of the total number of records returned by the API.
- Additional category field queries.
- Database-level schema validation.
- Database-level enforcement of unique application identifiers.
- Contact information accuracy against official FIU sources.
- Frontend audience filtering and labeling.
- Related resource retrieval.
- Administrative update operations.
- Performance and load testing.

The successful execution of the listed tests does not establish that all possible application functionality has been verified.

## 10. Conclusion

The MongoDB development database successfully supports the basic resource retrieval operations required by the FIU Student Health Resource Hub.

The representative dataset of 24 resources was successfully retrieved through MongoDB Atlas and the existing backend API.

Frontend testing also demonstrated successful resource display, category filtering, keyword searching, and individual resource navigation.

The verification results demonstrate that the expanded database is compatible with the existing application architecture.
## 11. Final Dataset Validation

Additional structural validation was performed on the resources.seed.json dataset using Node.js.

| Validation Check | Result | Status |
|---|---|---|
| Total resource records | 24 | Passed |
| Unique resource identifiers | 24 | Passed |
| Unique resource titles | 24 | Passed |
| Duplicate identifiers | 0 | Passed |
| Missing required fields | 0 | Passed |
| Invalid required field types | 0 | Passed |
| Invalid primary resource types | 0 | Passed |
| Invalid audience records | 0 | Passed |
| Invalid icons | 0 | Passed |
| Invalid colors | 0 | Passed |
| Invalid optional field records | 0 | Passed |
| Missing website addresses | 0 | Passed |

### 11.1 Resource Distribution

| Primary Resource Type | Number of Resources |
|---|---|
| Mental health | 3 |
| Physical health | 7 |
| Safety & support | 10 |
| Wellbeing | 4 |
| Total | 24 |

### 11.2 Audience Distribution

| Audience | Number of Resources |
|---|---|
| Students | 18 |
| Faculty | 10 |
| Staff | 10 |

Audience totals exceed the total number of resources because individual resources may serve multiple audiences.

### 11.3 Contact Information Review

The dataset contains 17 resources with telephone numbers and seven resources without telephone numbers.

All 24 resources contain HTTPS website addresses.

Telephone numbers were updated for the following resources:

- Student Health Clinics.
- Victim Empowerment Program.
- Healthy Living Program.
- Office of Employee Assistance.

The updates were applied to both the repository seed dataset and the MongoDB development database.

All four database updates were successful, and the updated values were confirmed through the backend API.

### 11.4 Outstanding Limitations

No structural errors were detected during the performed dataset validation checks.

However, the following limitations remain:

- Full independent verification of contact information and website functionality is pending.
- Database-level schema validation and unique identifier enforcement have not been confirmed.
- Frontend audience presentation requires additional review.
- Final database model approval remains subject to team review.

The dataset is suitable for development and functional demonstration but should undergo additional content verification before production deployment.
