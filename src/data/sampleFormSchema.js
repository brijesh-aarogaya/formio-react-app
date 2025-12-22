/**
 * Sample Form Schema for Demo/Development
 * This is a simple intake/output form schema for testing
 */

export const sampleIntakeOutputSchema = {
  "display": "form",
  "components": [
    {
      "label": "Patient Information",
      "mask": false,
      "type": "panel",
      "input": false,
      "key": "patientInfoPanel",
      "components": [
        {
          "label": "Date",
          "format": "yyyy-MM-dd",
          "tableView": false,
          "enableMinDateInput": false,
          "datePicker": {
            "disableWeekends": false,
            "disableWeekdays": false
          },
          "enableMaxDateInput": false,
          "key": "date",
          "type": "datetime",
          "input": true,
          "widget": {
            "type": "calendar",
            "displayInTimezone": "viewer",
            "locale": "en",
            "useLocaleSettings": false,
            "allowInput": true,
            "mode": "single",
            "enableTime": true,
            "noCalendar": false,
            "format": "yyyy-MM-dd hh:mm a",
            "hourIncrement": 1,
            "minuteIncrement": 1,
            "time_24hr": false,
            "minDate": null,
            "disableWeekends": false,
            "disableWeekdays": false,
            "maxDate": null
          }
        },
        {
          "label": "Time",
          "tableView": true,
          "key": "time",
          "type": "time",
          "input": true
        }
      ]
    },
    {
      "label": "Intake",
      "mask": false,
      "type": "panel",
      "input": false,
      "key": "intakePanel",
      "components": [
        {
          "label": "Oral (ml)",
          "mask": false,
          "tableView": false,
          "delimiter": false,
          "requireDecimal": false,
          "inputFormat": "plain",
          "truncateMultipleSpaces": false,
          "key": "oralMl",
          "type": "number",
          "input": true
        },
        {
          "label": "IV Fluids (ml)",
          "mask": false,
          "tableView": false,
          "delimiter": false,
          "requireDecimal": false,
          "inputFormat": "plain",
          "truncateMultipleSpaces": false,
          "key": "ivFluidsMl",
          "type": "number",
          "input": true
        },
        {
          "label": "Blood Products (ml)",
          "mask": false,
          "tableView": false,
          "delimiter": false,
          "requireDecimal": false,
          "inputFormat": "plain",
          "truncateMultipleSpaces": false,
          "key": "bloodProductsMl",
          "type": "number",
          "input": true
        },
        {
          "label": "Total Intake (ml)",
          "mask": false,
          "tableView": false,
          "delimiter": false,
          "requireDecimal": false,
          "inputFormat": "plain",
          "truncateMultipleSpaces": false,
          "key": "totalIntake",
          "type": "number",
          "input": true,
          "disabled": true,
          "calculateValue": "value = (row.oralMl || 0) + (row.ivFluidsMl || 0) + (row.bloodProductsMl || 0);"
        }
      ]
    },
    {
      "label": "Output",
      "mask": false,
      "type": "panel",
      "input": false,
      "key": "outputPanel",
      "components": [
        {
          "label": "Urine (ml)",
          "mask": false,
          "tableView": false,
          "delimiter": false,
          "requireDecimal": false,
          "inputFormat": "plain",
          "truncateMultipleSpaces": false,
          "key": "urineMl",
          "type": "number",
          "input": true
        },
        {
          "label": "Drainage (ml)",
          "mask": false,
          "tableView": false,
          "delimiter": false,
          "requireDecimal": false,
          "inputFormat": "plain",
          "truncateMultipleSpaces": false,
          "key": "drainageMl",
          "type": "number",
          "input": true
        },
        {
          "label": "Vomit (ml)",
          "mask": false,
          "tableView": false,
          "delimiter": false,
          "requireDecimal": false,
          "inputFormat": "plain",
          "truncateMultipleSpaces": false,
          "key": "vomitMl",
          "type": "number",
          "input": true
        },
        {
          "label": "Total Output (ml)",
          "mask": false,
          "tableView": false,
          "delimiter": false,
          "requireDecimal": false,
          "inputFormat": "plain",
          "truncateMultipleSpaces": false,
          "key": "totalOutput",
          "type": "number",
          "input": true,
          "disabled": true,
          "calculateValue": "value = (row.urineMl || 0) + (row.drainageMl || 0) + (row.vomitMl || 0);"
        }
      ]
    },
    {
      "label": "Notes",
      "autoExpand": false,
      "tableView": true,
      "key": "notes",
      "type": "textarea",
      "input": true
    }
  ]
};

export const sampleFormSchemaData = {
  id: "demo-schema-1",
  formDefinitionId: "demo-form-def-1",
  schema: sampleIntakeOutputSchema,
  customCss: `
    .formio-component-panel {
      margin-bottom: 20px;
      padding: 15px;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      background: #fafafa;
    }
    
    .formio-component-panel > .formio-component-label {
      font-size: 18px;
      font-weight: 600;
      color: #333;
      margin-bottom: 15px;
    }
    
    .form-control {
      border-radius: 6px;
      border: 1px solid #ddd;
      padding: 10px;
    }
    
    .form-control:focus {
      border-color: #3498db;
      box-shadow: 0 0 0 3px rgba(52, 152, 219, 0.1);
    }
  `
};
