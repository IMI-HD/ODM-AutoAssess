import datetime
import os
import glob
import xml.etree.ElementTree as ET
import json  # JSON-Modul importieren

from metadata_processing.test_case_generation import generate_test_cases
from metadata_processing.logging_utils import logging, initialize_logging
from metadata_processing.pretty_table_utils import (
    create_pretty_table,
    add_data_to_table,
)
from metadata_processing.er_diagram import parse_metadata_er_diagram


def get_translated_text(element, xpath, ns, lang="de"):
    """Extrahiert Text in der angegebenen Sprache (Standard: Deutsch)"""
    # Suche nach Text in der gewünschten Sprache
    for translated in element.findall(xpath, ns):
        if translated.get("{http://www.w3.org/XML/1998/namespace}lang") == lang:
            return translated.text

    # Falls keine Übersetzung in der gewünschten Sprache gefunden wurde, nimm die erste verfügbare
    first_text = element.find(xpath, ns)
    if first_text is not None:
        return first_text.text

    # Wenn gar nichts gefunden wurde
    return "-"


def cleanup_old_metadata_files(user_folder, file_oid):
    """Remove old metadata and SVG files for the given FileOID, keeping only the latest."""
    # Pattern for metadata files: {file_oid}_*_metadata.*
    metadata_pattern = os.path.join(user_folder, f"{file_oid}_*_metadata.*")
    svg_pattern = os.path.join(user_folder, f"{file_oid}_*.svg")

    # Get all matching files
    metadata_files = glob.glob(metadata_pattern)
    svg_files = glob.glob(svg_pattern)

    # Combine all files
    all_files = metadata_files + svg_files

    if not all_files:
        return

    # Sort by modification time (newest first)
    all_files.sort(key=os.path.getmtime, reverse=True)

    # Find the most recent timestamp from the newest file
    newest_file = all_files[0]
    basename = os.path.basename(newest_file)

    # Extract timestamp: for metadata files, it's between file_oid and _metadata
    # for svg files, it's after file_oid
    if "_metadata." in basename:
        # e.g., TEST_OID_2025-10-16_12-00_metadata.html
        timestamp_part = (
            basename.replace(f"{file_oid}_", "")
            .replace("_metadata", "")
            .rsplit(".", 1)[0]
        )
    else:
        # e.g., TEST_OID_2025-10-16_12-00.svg
        timestamp_part = basename.replace(f"{file_oid}_", "").rsplit(".", 1)[0]

    # Keep all files with this timestamp
    files_to_keep_pattern = f"{file_oid}_{timestamp_part}"

    # Delete files that don't match the newest timestamp
    for file_path in all_files:
        if files_to_keep_pattern not in os.path.basename(file_path):
            try:
                os.remove(file_path)
                logging.info(f"Removed old file: {file_path}")
            except Exception as e:
                logging.warning(f"Could not remove {file_path}: {e}")


def extract_metadata(xml_file, num_test_cases, user_folder, language="de"):
    try:
        # Zusätzliche Syntaxprüfung als Sicherheitsnetz
        try:
            tree = ET.parse(xml_file)
            root = tree.getroot()
        except ET.ParseError as e:
            logging.error(f"XML parsing error in extract_metadata: {e}")
            raise ValueError(f"The XML file contains syntax errors: {str(e)}")
        except Exception as e:
            logging.error(f"Unexpected error parsing XML file: {e}")
            raise ValueError(f"Error processing XML file: {str(e)}")

        user_folder = user_folder

        # Namespace
        ns = {
            "odm": "http://www.cdisc.org/ns/odm/v1.3",
            "xs": "http://www.w3.org/2001/XMLSchema",
        }

        # Extract information from the ODM element and GlobalVariables
        MetaData_Version = root.find(".//odm:MetaDataVersion", ns)
        odm_info = {
            "Description": root.get("Description"),
            "FileOID": root.get("FileOID"),
            "CreationDateTime": root.get("CreationDateTime"),
            "ODMVersion": root.get("ODMVersion"),
            "MetaDataVersionOID": MetaData_Version.get("OID"),
        }

        timestamp = datetime.datetime.now().strftime("%Y-%m-%d_%H-%M")
        FileOID = odm_info.get("FileOID")
        ODMFileName = f"{FileOID}_{timestamp}"

        # Extract MeasurementUnits
        measurement_units = []
        for measurement_unit in root.findall(".//odm:MeasurementUnit", ns):
            symbol_translations = [
                {
                    "Language": symbol.get(
                        "{http://www.w3.org/XML/1998/namespace}lang"
                    ),
                    "Text": symbol.text,
                }
                for symbol in measurement_unit.findall(
                    "./odm:Symbol/odm:TranslatedText", ns
                )
            ]

            measurement_info = {
                "OID": measurement_unit.get("OID"),
                "Name": measurement_unit.get("Name"),
                "Symbols": symbol_translations,
                # Add more relevant information if needed
            }
            measurement_units.append(measurement_info)

        protocol_info = []
        for protocol in root.findall(".//odm:Protocol", ns):
            study_event_ref_info = []
            for study_event_ref in protocol.findall("./odm:StudyEventRef", ns):
                study_event_ref_info.append(
                    {
                        "StudyEventOID": study_event_ref.get("StudyEventOID"),
                        "Mandatory": study_event_ref.get("Mandatory"),
                    }
                )
            protocol_info.append({"study_event_ref_info": study_event_ref_info})

        # Extract StudyEvents
        study_events = []
        for study_event_def in root.findall(".//odm:StudyEventDef", ns):
            study_event_info = {
                "OID": study_event_def.get("OID"),
                "Name": study_event_def.get("Name"),
                "Repeating": study_event_def.get("Repeating"),
                "Type": study_event_def.get("Type"),
                "Forms": [
                    {
                        "FormOID": form_ref.get("FormOID"),
                        "OrderNumber": form_ref.get("OrderNumber"),
                        "Mandatory": form_ref.get("Mandatory"),
                        "CollectionExceptionConditionOID": form_ref.get(
                            "CollectionExceptionConditionOID"
                        ),
                    }
                    for form_ref in study_event_def.findall("./odm:FormRef", ns)
                ],
            }
            study_events.append(study_event_info)

        # Extract all StudyEventOIDs from protocol_info
        protocol_study_oid_order = [
            study_event["StudyEventOID"]
            for study_event_info in protocol_info
            for study_event in study_event_info["study_event_ref_info"]
        ]

        # Sort study_events based on the order of StudyEventOIDs in protocol_study_oid_order
        if protocol_study_oid_order:
            study_events = sorted(
                study_events, key=lambda x: protocol_study_oid_order.index(x["OID"])
            )

        # Extract Forms
        forms = []
        for form_def in root.findall(".//odm:FormDef", ns):
            form_info = {
                "OID": form_def.get("OID"),
                "Name": form_def.get("Name"),
                "Repeating": form_def.get("Repeating"),
                "ItemGroupRefs": [
                    {
                        "ItemGroupOID": item_group_ref.get("ItemGroupOID"),
                        "OrderNumber": item_group_ref.get("OrderNumber"),
                        "Mandatory": item_group_ref.get("Mandatory"),
                        "CollectionExceptionConditionOID": item_group_ref.get(
                            "CollectionExceptionConditionOID"
                        ),
                    }
                    for item_group_ref in form_def.findall("./odm:ItemGroupRef", ns)
                ],
                "Aliases": [
                    {"Context": alias.get("Context"), "Name": alias.get("Name")}
                    for alias in form_def.findall("./odm:Alias", ns)
                ],
            }
            forms.append(form_info)

        all_form_refs = [
            form_ref
            for study_event_info in study_events
            for form_ref in study_event_info["Forms"]
        ]
        Forms_oid_order = [form_ref["FormOID"] for form_ref in all_form_refs]

        # Sort the FormsDefs based on the order of ItemOIDs in item_oid_order
        if Forms_oid_order:
            forms = sorted(forms, key=lambda x: Forms_oid_order.index(x["OID"]))

        # Extract ItemGroupDef
        item_group_defs = []
        for item_group_def in root.findall(".//odm:ItemGroupDef", ns):
            forms_oid_list = [
                form_info["OID"]
                for form_info in forms
                if any(
                    item_group_ref["ItemGroupOID"] == item_group_def.get("OID")
                    for item_group_ref in form_info["ItemGroupRefs"]
                )
            ]

            item_group_info = {
                "OID": item_group_def.get("OID"),
                "Name": item_group_def.get("Name"),
                "Repeating": item_group_def.get("Repeating"),
                "SASDatasetName": item_group_def.get("SASDatasetName"),
                "Comment": get_translated_text(
                    item_group_def, "./odm:Description/odm:TranslatedText", ns, language
                ),
                "FormsOID": forms_oid_list[0]
                if forms_oid_list
                else "-",  # Verwenden Sie das erste Element oder '-' falls leer
                "ItemRefs": [
                    {
                        "OrderNumber": item_ref.get("OrderNumber"),
                        "Mandatory": item_ref.get("Mandatory"),
                        "ItemOID": item_ref.get("ItemOID"),
                        "MethodOID": item_ref.get("MethodOID"),
                        "CollectionExceptionConditionOID": item_ref.get(
                            "CollectionExceptionConditionOID"
                        ),
                    }
                    for item_ref in item_group_def.findall("./odm:ItemRef", ns)
                ],
                "Aliases": [
                    {"Context": alias.get("Context"), "Name": alias.get("Name")}
                    for alias in item_group_def.findall("./odm:Alias", ns)
                ],
                # Add more relevant information if needed
            }

            item_group_defs.append(item_group_info)

        all_group_refs = [
            group_ref for form_info in forms for group_ref in form_info["ItemGroupRefs"]
        ]
        group_oid_order = [group_ref["ItemGroupOID"] for group_ref in all_group_refs]

        # Sort the ItemDefs based on the order of ItemOIDs in item_oid_order
        if group_oid_order:
            item_group_defs = sorted(
                item_group_defs, key=lambda x: group_oid_order.index(x["OID"])
            )

        # Extract ItemDef
        item_defs = []
        for item_def in root.findall(".//odm:ItemDef", ns):
            item_info = {
                "OID": item_def.get("OID"),
                "Name": item_def.get("Name"),
                "DataType": item_def.get("DataType"),
                #'SASFieldName': item_def.get('SASFieldName'),
                "Comment": get_translated_text(item_def, "./odm:Comment", ns, language),
                "Question": get_translated_text(
                    item_def, "./odm:Question/odm:TranslatedText", ns, language
                ),
                "Aliases": [
                    {"Context": alias.get("Context"), "Name": alias.get("Name")}
                    for alias in item_def.findall("./odm:Alias", ns)
                ],
                "StudyEventOID": "-",
                "FormsOID": "-",
                "GroupOID": "-",
                "GroupOrderNumber": "-",
                "Mandatory": "-",
                "CodeListRef": None,
                "MethodOID": "-",
                "ConditionOID": "-",
                "GroupConditionOID": None,
                "FormConditionOID": None,
                # Add more relevant information if needed
            }

            # Extract CodeListRef, if present
            code_list_ref = item_def.find("./odm:CodeListRef", ns)
            if code_list_ref is not None:
                item_info["CodeListRef"] = code_list_ref.get("CodeListOID")

            # Extract MeasurementUnitRef, if present
            measurement_unit_ref = item_def.find("./odm:MeasurementUnitRef", ns)
            if measurement_unit_ref is not None:
                item_info["MeasurementUnitRef"] = measurement_unit_ref.get(
                    "MeasurementUnitOID"
                )

            # Extract RangeChecks, if present
            range_checks = []
            for range_check in item_def.findall("./odm:RangeCheck", ns):
                check_info = {
                    "Comparator": range_check.get("Comparator"),
                    "SoftHard": range_check.get("SoftHard"),
                    "CheckValue": range_check.find("./odm:CheckValue", ns).text,
                    "ErrorMessage": range_check.find(
                        "./odm:ErrorMessage/odm:TranslatedText", ns
                    ).text
                    if range_check.find("./odm:ErrorMessage/odm:TranslatedText", ns)
                    is not None
                    else "-",
                }
                range_checks.append(check_info)

            if range_checks:
                item_info["RangeChecks"] = range_checks

            item_defs.append(item_info)

        # Update ItemDefs with ItemGroup information
        for item_group_info in item_group_defs:
            for item_def in item_defs:
                for item_group_ref in item_group_info.get("ItemRefs", []):
                    if item_group_ref.get("ItemOID") == item_def.get("OID"):
                        item_def["GroupOrderNumber"] = item_group_ref.get(
                            "OrderNumber", "-"
                        )
                        item_def["Mandatory"] = item_group_ref.get("Mandatory", "-")
                        item_def["FormsOID"] = item_group_info.get("FormsOID", "-")
                        item_def["GroupOID"] = item_group_info.get("OID", "-")
                        item_def["MethodOID"] = item_group_ref.get("MethodOID", "-")
                        item_def["ConditionOID"] = item_group_ref.get(
                            "CollectionExceptionConditionOID", "-"
                        )

        # Add StudyEventOID to the items
        for study_event_info in study_events:
            for item_def in item_defs:
                for form_ref in study_event_info.get("Forms", []):
                    if form_ref.get("FormOID") == item_def.get("FormsOID"):
                        item_def["StudyEventOID"] = study_event_info.get("OID")

        # Transfer condition from form level to item
        for study_event_info in study_events:
            for item_def in item_defs:
                for forms_ref in study_event_info.get("Forms", []):
                    if (
                        forms_ref.get("FormOID") == item_def.get("FormsOID")
                        and forms_ref.get("CollectionExceptionConditionOID") is not None
                    ):
                        item_def["FormConditionOID"] = forms_ref.get(
                            "CollectionExceptionConditionOID"
                        )

        # Transfer condition from group level to item
        for form in forms:
            for item_def in item_defs:
                for group_ref in form.get("ItemGroupRefs", []):
                    if (
                        group_ref.get("ItemGroupOID") == item_def.get("GroupOID")
                        and group_ref.get("CollectionExceptionConditionOID") is not None
                    ):
                        item_def["GroupConditionOID"] = group_ref.get(
                            "CollectionExceptionConditionOID"
                        )

        # Extract all ItemOIDs from all ItemRefs in all groups
        all_item_refs = [
            item_ref
            for group_info in item_group_defs
            for item_ref in group_info["ItemRefs"]
        ]
        item_oid_order = [item_ref["ItemOID"] for item_ref in all_item_refs]

        # Sort the ItemDefs based on the order of ItemOIDs in item_oid_order
        if item_oid_order:
            item_defs = sorted(item_defs, key=lambda x: item_oid_order.index(x["OID"]))

        # Extract CodeLists
        code_lists = {}
        for code_list in root.findall(".//odm:CodeList", ns):
            code_list_info = {
                "OID": code_list.get("OID"),
                "Name": code_list.get("Name"),
                "DataType": code_list.get("DataType"),
                "SASFormatName": code_list.get("SASFormatName"),
                "CodeListItems": [
                    {
                        "CodedValue": item.get("CodedValue"),
                        "Decode": get_translated_text(
                            item, "./odm:Decode/odm:TranslatedText", ns, language
                        ),
                    }
                    for item in code_list.findall("./odm:CodeListItem", ns)
                ],
                "InUseStatus": "-",
            }
            code_lists[code_list_info["OID"]] = code_list_info

        item_code_list_oids = []
        for item_def in item_defs:
            code_list_ref = item_def.get("CodeListRef")
            if code_list_ref is not None:
                item_code_list_oids.append(code_list_ref)

        for oid, code_list_info in code_lists.items():
            if oid in item_code_list_oids:
                code_list_info["InUseStatus"] = "Used"
            else:
                code_list_info["InUseStatus"] = "Unused.!!"

        # Extract ConditionDefs
        condition_defs = []
        for condition_def in root.findall(".//odm:ConditionDef", ns):
            condition_info = {
                "OID": condition_def.get("OID"),
                "Name": condition_def.get("Name"),
                "Description": get_translated_text(
                    condition_def, "./odm:Description/odm:TranslatedText", ns, language
                ),
                "FormalExpression": get_translated_text(
                    condition_def, "./odm:FormalExpression", ns, language
                ),
                # Fuegen Sie weitere relevante Informationen hinzu
                "InUseStatus": "-",
            }
            condition_defs.append(condition_info)

        condition_oids = []
        for item_def in item_defs:
            condition_oids.append(item_def.get("ConditionOID"))
            condition_oids.append(item_def.get("FormConditionOID"))
            condition_oids.append(item_def.get("GroupConditionOID"))

        for condition_info in condition_defs:
            if condition_info["OID"] in condition_oids:
                condition_info["InUseStatus"] = "Used"
            elif condition_info["OID"] not in condition_oids:
                condition_info["InUseStatus"] = "Unused.!!"

        # Remove possible duplicates and empty entries
        condition_oids = list(filter(None, set(condition_oids)))

        # Extract MethodDefs
        method_defs = []
        for method_def in root.findall(".//odm:MethodDef", ns):
            method_info = {
                "OID": method_def.get("OID"),
                "Name": method_def.get("Name"),
                "Type": method_def.get("Type"),
                "Description": get_translated_text(
                    method_def, "./odm:Description/odm:TranslatedText", ns, language
                ),
                "FormalExpression": get_translated_text(
                    method_def, "./odm:FormalExpression", ns, language
                ),
                "InUseStatus": "-",
                # Add more relevant information if needed
            }
            method_defs.append(method_info)

        method_oids = []
        for item_def in item_defs:
            method_oids.append(item_def.get("MethodOID"))

        for method_info in method_defs:
            if method_info["OID"] in method_oids:
                method_info["InUseStatus"] = "Used"
            elif method_info["OID"] not in method_oids:
                method_info["InUseStatus"] = "Unused.!!"

        # ........ Create PrettyTables ...................................

        # Create PrettyTables for each data category
        fields_item_defs = [
            "OID",
            "Name",
            "DataType",
            "Question",
            "MeasurementUnitRef",
            "RangeChecks",
            "FormsOID",
            "GroupOID",
            "Mandatory",
            "CodeListRef",
            "MethodOID",
            "ConditionOID",
            "GroupConditionOID",
            "FormConditionOID",
            "Aliases",
        ]
        table_item_defs = create_pretty_table(fields_item_defs, "item-defs-table")
        table_item_defs.field_names[
            table_item_defs.field_names.index("MeasurementUnitRef")
        ] = "Measurement Unit Ref"
        table_item_defs.field_names[
            table_item_defs.field_names.index("RangeChecks")
        ] = "Range Checks"
        table_item_defs.field_names[table_item_defs.field_names.index("FormsOID")] = (
            "Forms OID"
        )
        table_item_defs.field_names[table_item_defs.field_names.index("GroupOID")] = (
            "Group OID"
        )
        table_item_defs.field_names[
            table_item_defs.field_names.index("CodeListRef")
        ] = "Code List Ref"
        table_item_defs.field_names[table_item_defs.field_names.index("MethodOID")] = (
            "Method OID"
        )
        table_item_defs.field_names[
            table_item_defs.field_names.index("GroupConditionOID")
        ] = "Group Condition OID"
        table_item_defs.field_names[
            table_item_defs.field_names.index("FormConditionOID")
        ] = "Form Condition OID"
        table_item_defs.field_names[
            table_item_defs.field_names.index("ConditionOID")
        ] = "Item Condition OID"
        table_item_defs.field_names[table_item_defs.field_names.index("Aliases")] = (
            "Aliases"
        )
        add_data_to_table(table_item_defs, fields_item_defs, item_defs)

        fields_method_defs = [
            "OID",
            "Name",
            "Type",
            "Description",
            "FormalExpression",
            "InUseStatus",
        ]
        table_method_defs = create_pretty_table(fields_method_defs, "method-defs-table")
        table_method_defs.field_names[
            table_method_defs.field_names.index("FormalExpression")
        ] = "Formal Expression"
        table_method_defs.field_names[
            table_method_defs.field_names.index("InUseStatus")
        ] = "In Use Status"
        add_data_to_table(table_method_defs, fields_method_defs, method_defs)

        fields_study_events = ["OID", "Name", "Repeating", "Type", "Forms"]
        table_study_events = create_pretty_table(
            fields_study_events, "study-events-table"
        )
        add_data_to_table(table_study_events, fields_study_events, study_events)

        fields_forms = ["OID", "Name", "Repeating", "ItemGroupRefs", "Aliases"]
        table_forms = create_pretty_table(fields_forms, "forms-table")
        table_forms.field_names[table_forms.field_names.index("ItemGroupRefs")] = (
            "Item Group Refs"
        )
        add_data_to_table(table_forms, fields_forms, forms)

        fields_item_group_defs = [
            "OID",
            "Name",
            "Repeating",
            "Comment",
            "Description",
            "FormsOID",
            "ItemRefs",
            "Aliases",
        ]
        table_item_group_defs = create_pretty_table(
            fields_item_group_defs, "item-group-defs-table"
        )
        table_item_group_defs.field_names[
            table_item_group_defs.field_names.index("FormsOID")
        ] = "Forms OID"
        table_item_group_defs.field_names[
            table_item_group_defs.field_names.index("ItemRefs")
        ] = "Item Refs"
        add_data_to_table(
            table_item_group_defs, fields_item_group_defs, item_group_defs
        )

        fields_forms = ["OID", "Name", "Repeating", "ItemGroupRefs", "Aliases"]
        table_forms = create_pretty_table(fields_forms, "forms-table")
        table_forms.field_names[table_forms.field_names.index("ItemGroupRefs")] = (
            "Item Group Refs"
        )
        add_data_to_table(table_forms, fields_forms, forms)

        fields_item_group_defs = [
            "OID",
            "Name",
            "Repeating",
            "Comment",
            "Description",
            "FormsOID",
            "ItemRefs",
            "Aliases",
        ]
        table_item_group_defs = create_pretty_table(
            fields_item_group_defs, "item-group-defs-table"
        )
        table_item_group_defs.field_names[
            table_item_group_defs.field_names.index("FormsOID")
        ] = "Forms OID"
        table_item_group_defs.field_names[
            table_item_group_defs.field_names.index("ItemRefs")
        ] = "Item Refs"
        add_data_to_table(
            table_item_group_defs, fields_item_group_defs, item_group_defs
        )

        fields_code_lists = ["OID", "Name", "DataType", "CodeListItems", "InUseStatus"]
        table_code_lists = create_pretty_table(fields_code_lists, "code-lists-table")
        table_code_lists.field_names[
            table_code_lists.field_names.index("InUseStatus")
        ] = "In Use Status"
        table_code_lists.field_names[
            table_code_lists.field_names.index("CodeListItems")
        ] = "Code List Items"
        add_data_to_table(table_code_lists, fields_code_lists, code_lists.values())

        fields_condition_defs = [
            "OID",
            "Name",
            "Description",
            "FormalExpression",
            "InUseStatus",
        ]
        table_condition_defs = create_pretty_table(
            fields_condition_defs, "condition-defs-table"
        )
        table_condition_defs.field_names[
            table_condition_defs.field_names.index("FormalExpression")
        ] = "Formal Expression"
        table_condition_defs.field_names[
            table_condition_defs.field_names.index("InUseStatus")
        ] = "In Use Status"
        add_data_to_table(table_condition_defs, fields_condition_defs, condition_defs)

        fields_measurement_units = ["OID", "Name", "Symbols"]
        table_measurement_units = create_pretty_table(
            fields_measurement_units, "measurement-units-table"
        )
        add_data_to_table(
            table_measurement_units, fields_measurement_units, measurement_units
        )

        # Combine HTML strings of the tables
        html_content = f"""
            <html>
            <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <style>
                body {{
                width: 100vw; /* Set width to full screen */
                margin: 0; /* Remove margin */
                padding: 0; /* Remove padding */
                }}

                table {{
                max-width: 100%;
                border-collapse: collapse;
                }}

                th, td {{
                border: 1px solid #ddd;
                padding: 8px;
                text-align: left;
                font-size: 1em; /* Dynamic font size */
                }}

                th {{
                font-weight: bold; /* Bold table headers */
                }}

                tr {{
                line-height: 1.5; /* Dynamic row height */
                }}

                .table-title {{
                font-size: medium;
                margin-top: 20px;
                }}
            </style>
            <title>ODM Metadata Tables</title>
            </head>
            <body>
                
                <h2 class="table-title">ODM Information</h2>
                <table>
                    <tr>
                        <th>Attribute</th>
                        <th>Value</th>
                    </tr>
                    {"".join(f"<tr><td>{key}</td><td>{value}</td></tr>" for key, value in odm_info.items())}
                </table>
                
                <h2 class="table-title">Study Events</h2>
                {table_study_events.get_html_string()}

            <h2 class="table-title">Forms</h2>
            {table_forms.get_html_string()}

            <h2 class="table-title">Item Group Definitions</h2>
            {table_item_group_defs.get_html_string()}

            <h2 class="table-title">Item Definitions</h2>
            {table_item_defs.get_html_string()}

            <h2 class="table-title">Code Lists (Choices)</h2>
            {table_code_lists.get_html_string()}

            <h2 class="table-title">Condition Definitions</h2>
            {table_condition_defs.get_html_string()}

            <h2 class="table-title">Method Definitions</h2>
            {table_method_defs.get_html_string()}

            <h2 class="table-title">Measurement Units</h2>
            {table_measurement_units.get_html_string()}

            </body>
            </html>
        """

        # Delete all files
        # folder_path = os.path.join("web_Front_end", "generated_files")
        # delete_all_files_in_folder(folder_path)

        # Save combined HTML string with dynamically generated filename
        MetaFilePath = os.path.join(user_folder, f"{ODMFileName}_metadata.html")
        with open(MetaFilePath, "w", encoding="utf-8") as html_file:
            html_file.write(html_content)

        # Zusätzlich als JSON speichern
        # logging.info("Speichere Metadaten auch als JSON...")

        # Sammle alle Metadaten in einem Dictionary
        all_metadata = {
            "odm_info": odm_info,
            "study_events": study_events,
            "forms": forms,
            "item_group_defs": item_group_defs,
            "item_defs": item_defs,
            "code_lists": list(
                code_lists.values()
            ),  # Umwandlung von dict_values in Liste
            "condition_defs": condition_defs,
            "method_defs": method_defs,
            "measurement_units": measurement_units,
        }

        # Speichere alle Metadaten in einer Datei
        json_meta_path = os.path.join(user_folder, f"{ODMFileName}_metadata.json")
        with open(json_meta_path, "w", encoding="utf-8") as json_file:
            json.dump(all_metadata, json_file, indent=2, ensure_ascii=False)

        # Speichere jede Metadatenkategorie auch einzeln
        json_odm_info_path = os.path.join(user_folder, "odm_info.json")
        json_study_events_path = os.path.join(user_folder, "study_events.json")
        json_forms_path = os.path.join(user_folder, "forms.json")
        json_item_group_defs_path = os.path.join(user_folder, "item_group_defs.json")
        json_item_defs_path = os.path.join(user_folder, "item_defs.json")
        json_code_lists_path = os.path.join(user_folder, "code_lists.json")
        json_condition_defs_path = os.path.join(user_folder, "condition_defs.json")
        json_method_defs_path = os.path.join(user_folder, "method_defs.json")
        json_measurement_units_path = os.path.join(
            user_folder, "measurement_units.json"
        )

        with open(json_odm_info_path, "w", encoding="utf-8") as json_file:
            json.dump(odm_info, json_file, indent=2, ensure_ascii=False)

        with open(json_study_events_path, "w", encoding="utf-8") as json_file:
            json.dump(study_events, json_file, indent=2, ensure_ascii=False)

        with open(json_forms_path, "w", encoding="utf-8") as json_file:
            json.dump(forms, json_file, indent=2, ensure_ascii=False)

        with open(json_item_group_defs_path, "w", encoding="utf-8") as json_file:
            json.dump(item_group_defs, json_file, indent=2, ensure_ascii=False)

        with open(json_item_defs_path, "w", encoding="utf-8") as json_file:
            json.dump(item_defs, json_file, indent=2, ensure_ascii=False)

        with open(json_code_lists_path, "w", encoding="utf-8") as json_file:
            json.dump(
                list(code_lists.values()), json_file, indent=2, ensure_ascii=False
            )

        with open(json_condition_defs_path, "w", encoding="utf-8") as json_file:
            json.dump(condition_defs, json_file, indent=2, ensure_ascii=False)

        with open(json_method_defs_path, "w", encoding="utf-8") as json_file:
            json.dump(method_defs, json_file, indent=2, ensure_ascii=False)

        with open(json_measurement_units_path, "w", encoding="utf-8") as json_file:
            json.dump(measurement_units, json_file, indent=2, ensure_ascii=False)

        # Clean up old metadata files after creating new ones
        cleanup_old_metadata_files(user_folder, FileOID)

        # logging.info(f"Alle Metadaten wurden erfolgreich als JSON in {user_folder} gespeichert.")

        return (
            ODMFileName,
            table_item_defs,
            table_condition_defs,
            table_method_defs,
            item_defs,
            code_lists,
            method_defs,
            condition_defs,
            study_events,
            forms,
            item_group_defs,
            measurement_units,
            odm_info,
        )
    except Exception as e:
        # Error handling and logging of errors
        logging.error(f"Error executing the program: {e}", exc_info=True)
