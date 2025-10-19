import xml.etree.ElementTree as ET
from graphviz import Digraph
import logging


# Funktion zum Parsen der XML-Datei
def parse_metadata_er_diagram(xml_file, ODMFileName, language="de"):
    tree = ET.parse(xml_file)
    root = tree.getroot()
    namespaces = {"odm": "http://www.cdisc.org/ns/odm/v1.3"}  # XML-Namespace

    entities = []
    relationships = []
    conditions = {}
    methods = {}

    # Hilfsfunktion zum Abrufen von übersetztem Text
    def get_translated_text(element, language="de"):
        """Holt den übersetzten Text für die angegebene Sprache."""
        for translated_text in element.findall(".//odm:TranslatedText", namespaces):
            lang = translated_text.attrib.get(
                "{http://www.w3.org/XML/1998/namespace}lang", ""
            )
            if lang == language:
                return translated_text.text
        # Fallback: Ersten verfügbaren Text nehmen
        first_text = element.find(".//odm:TranslatedText", namespaces)
        return first_text.text if first_text is not None else ""

    # Farbzuordnung für verschiedene Entitätsarten
    entity_colors = {
        "Study": "#A3C1AD",  # dark green
        "StudyEvent": "#FFB6C1",  # light red
        "Form": "#FFDAB9",  # light orange
        "ItemGroup": "#C2DFFF",  # light blue
        "Item": "#D8BFD8",  # lilac
        "CodeList": "#B8E986",  # light green
        "CodeListItem": "#FFE4E1",  # pink
        "Method": "#FFFACD",  # yellow
        "Condition": "#D3D3D3",  # light gray
    }

    # Read conditions (OID → Name + Formal Expression)
    for condition in root.findall(".//odm:ConditionDef", namespaces):
        try:
            condition_oid = condition.attrib["OID"]
            condition_name = condition.attrib.get("Name", "")
            formal_expr = condition.find(".//odm:FormalExpression", namespaces)
            condition_expression = formal_expr.text if formal_expr is not None else ""
            conditions[condition_oid] = {
                "name": condition_name,
                "expression": condition_expression,
            }
        except Exception as e:
            logging.error(f"Error parsing ConditionDef: {e}")

    # Read methods (OID → Name + Formal Expression)
    for method in root.findall(".//odm:MethodDef", namespaces):
        try:
            method_oid = method.attrib["OID"]
            method_name = method.attrib.get("Name", "")
            formal_expr = method.find(".//odm:FormalExpression", namespaces)
            method_expression = formal_expr.text if formal_expr is not None else ""
            methods[method_oid] = {"name": method_name, "expression": method_expression}
        except Exception as e:
            logging.error(f"Error parsing MethodDef: {e}")

    # Study as the top-level entity
    study = root.find(".//odm:Study", namespaces)
    if study is None:
        logging.error("No Study element found in XML.")
        return
    study_name_elem = study.find(".//odm:StudyName", namespaces)
    study_name = (
        study_name_elem.text if study_name_elem is not None else "Unknown Study"
    )
    study_oid = study.attrib.get("OID", "UnknownOID")
    entities.append({"type": "Study", "name": study_name, "oid": study_oid})

    # StudyEventDef entities
    study_event_oids = []
    for event in root.findall(".//odm:StudyEventDef", namespaces):
        try:
            event_oid = event.attrib["OID"]
            event_name = event.attrib.get("Name", event_oid)
            entities.append(
                {"type": "StudyEvent", "name": event_name, "oid": event_oid}
            )
            relationships.append((study_oid, event_oid, None, None))
            study_event_oids.append(event_oid)
        except Exception as e:
            logging.error(f"Error parsing StudyEventDef: {e}")

    # FormDef entities
    form_oids = []
    for form in root.findall(".//odm:FormDef", namespaces):
        try:
            form_oid = form.attrib["OID"]
            form_name = form.attrib.get("Name", form_oid)
            entities.append({"type": "Form", "name": form_name, "oid": form_oid})
            form_oids.append(form_oid)

            for event in root.findall(".//odm:StudyEventDef", namespaces):
                for form_ref in event.findall(".//odm:FormRef", namespaces):
                    if form_ref.attrib.get("FormOID") == form_oid:
                        condition_oid = form_ref.attrib.get(
                            "CollectionExceptionConditionOID"
                        )
                        if condition_oid:
                            condition = conditions.get(condition_oid)
                            if condition is not None:
                                condition_label = f"{condition_oid}\\n{condition.get('name', '')}\\n{condition.get('expression', '')}"
                            else:
                                condition_label = f"{condition_oid}\\nUnknown Condition"
                            relationships.append(
                                (
                                    event.attrib["OID"],
                                    form_oid,
                                    condition_label,
                                    condition_oid,
                                )
                            )
                        else:
                            relationships.append(
                                (event.attrib["OID"], form_oid, None, None)
                            )
        except Exception as e:
            logging.error(f"Error parsing FormDef: {e}")

    # ItemGroupDef entities
    item_group_oids = []
    for group in root.findall(".//odm:ItemGroupDef", namespaces):
        try:
            group_oid = group.attrib["OID"]
            group_name = group.attrib.get("Name", group_oid)
            entities.append({"type": "ItemGroup", "name": group_name, "oid": group_oid})
            item_group_oids.append(group_oid)

            for form in root.findall(".//odm:FormDef", namespaces):
                for group_ref in form.findall(".//odm:ItemGroupRef", namespaces):
                    if group_ref.attrib.get("ItemGroupOID") == group_oid:
                        condition_oid = group_ref.attrib.get(
                            "CollectionExceptionConditionOID"
                        )
                        if condition_oid:
                            condition = conditions.get(condition_oid)
                            if condition is not None:
                                condition_label = f"{condition_oid}\\n{condition.get('name', '')}\\n{condition.get('expression', '')}"
                            else:
                                condition_label = f"{condition_oid}\\nUnknown Condition"
                            relationships.append(
                                (
                                    form.attrib["OID"],
                                    group_oid,
                                    condition_label,
                                    condition_oid,
                                )
                            )
                        else:
                            relationships.append(
                                (form.attrib["OID"], group_oid, None, None)
                            )
        except Exception as e:
            logging.error(f"Error parsing ItemGroupDef: {e}")

    # ItemDef entities
    item_oids = []
    for item in root.findall(".//odm:ItemDef", namespaces):
        try:
            item_oid = item.attrib["OID"]
            item_name = item.attrib.get("Name", item_oid)

            # Versuche, die übersetzte Frage zu bekommen
            question_elem = item.find(".//odm:Question", namespaces)
            if question_elem is not None:
                item_question = get_translated_text(question_elem, language)
                # Verwende die Frage als Name, falls verfügbar
                if item_question:
                    item_name = (
                        item_question[:50] + "..."
                        if len(item_question) > 50
                        else item_question
                    )

            entities.append({"type": "Item", "name": item_name, "oid": item_oid})
            item_oids.append(item_oid)

            # Beziehungen zu ItemGroups + Methods
            for group in root.findall(".//odm:ItemGroupDef", namespaces):
                for item_ref in group.findall(".//odm:ItemRef", namespaces):
                    if item_ref.attrib.get("ItemOID") == item_oid:
                        condition_oid = item_ref.attrib.get(
                            "CollectionExceptionConditionOID"
                        )
                        method_oid = item_ref.attrib.get("MethodOID")

                        if condition_oid:
                            condition = conditions.get(condition_oid)
                            if condition is not None:
                                condition_label = f"{condition_oid}\\n{condition.get('name', '')}\\n{condition.get('expression', '')}"
                            else:
                                condition_label = f"{condition_oid}\\nUnknown Condition"
                            relationships.append(
                                (
                                    group.attrib["OID"],
                                    item_oid,
                                    condition_label,
                                    condition_oid,
                                )
                            )
                        else:
                            relationships.append(
                                (group.attrib["OID"], item_oid, None, None)
                            )

                        if method_oid and method_oid in methods:
                            method = methods[method_oid]
                            entities.append(
                                {
                                    "type": "Method",
                                    "name": method["name"],
                                    "oid": method_oid,
                                    "expression": method["expression"],
                                }
                            )
                            relationships.append((item_oid, method_oid, None, None))
        except Exception as e:
            logging.error(f"Error parsing ItemDef: {e}")

    # CodeList & CodeListItem entities
    codelist_oids = []
    for codelist in root.findall(".//odm:CodeList", namespaces):
        try:
            codelist_oid = codelist.attrib["OID"]
            codelist_name = codelist.attrib.get("Name", codelist_oid)
            entities.append(
                {"type": "CodeList", "name": codelist_name, "oid": codelist_oid}
            )
            codelist_oids.append(codelist_oid)

            # Beziehungen Item → CodeList
            for item in root.findall(".//odm:ItemDef", namespaces):
                for codelist_ref in item.findall(".//odm:CodeListRef", namespaces):
                    if codelist_ref.attrib.get("CodeListOID") == codelist_oid:
                        relationships.append(
                            (item.attrib["OID"], codelist_oid, None, None)
                        )

            # CodeListItem-Knoten
            for codelist_item in codelist.findall(".//odm:CodeListItem", namespaces):
                coded_value = codelist_item.attrib["CodedValue"]

                # Versuche, den übersetzten Decode-Text zu bekommen
                decode_elem = codelist_item.find(".//odm:Decode", namespaces)
                decode_text = coded_value  # Fallback
                if decode_elem is not None:
                    translated_decode = get_translated_text(decode_elem, language)
                    if translated_decode:
                        decode_text = translated_decode

                codelist_item_oid = f"{codelist_oid}_{coded_value}"
                entities.append(
                    {
                        "type": "CodeListItem",
                        "name": decode_text,
                        "oid": codelist_item_oid,
                    }
                )
                relationships.append((codelist_oid, codelist_item_oid, None, None))
        except Exception as e:
            logging.error(f"Error parsing CodeList: {e}")

    generate_er_diagram(
        entities,
        relationships,
        study_event_oids,
        form_oids,
        item_group_oids,
        item_oids,
        codelist_oids,
        entity_colors,
        ODMFileName,
    )


# Create diagram with Graphviz
def generate_er_diagram(
    entities,
    relationships,
    study_event_oids,
    form_oids,
    item_group_oids,
    item_oids,
    codelist_oids,
    entity_colors,
    output_file,
):
    try:
        dot = Digraph(comment="ER Diagram")
        dot.attr(rankdir="LR")

        for entity in entities:
            try:
                label = f"{entity['type']}\\n{entity['name']}\\n(OID: {entity['oid']})"
                if entity["type"] == "Method":
                    label += f"\\nFormal Expression: {entity.get('expression', '')}"
                color = entity_colors.get(entity["type"], "#FFFFFF")
                dot.node(
                    entity["oid"],
                    label=label,
                    shape="rectangle",
                    style="filled",
                    fillcolor=color,
                )
            except Exception as e:
                logging.error(f"Error adding entity node: {e}")

        # Subgraphs for same vertical position of entities
        for oids in [
            study_event_oids,
            form_oids,
            item_group_oids,
            item_oids,
            codelist_oids,
        ]:
            try:
                with dot.subgraph() as sub:
                    sub.attr(rank="same")
                    for oid in oids:
                        sub.node(oid)
            except Exception as e:
                logging.error(f"Error creating subgraph: {e}")

        # Add relationships
        for source, target, label, condition_oid in relationships:
            try:
                if label:
                    dot.node(
                        condition_oid,
                        label=label,
                        shape="ellipse",
                        fontsize="10",
                        style="filled",
                        fillcolor="lightgray",
                    )
                    dot.edge(source, condition_oid)
                    dot.edge(condition_oid, target)
                else:
                    dot.edge(source, target)
            except Exception as e:
                logging.error(f"Error adding edge: {e}")

        # Legend as a separate subgraph
        try:
            with dot.subgraph(name="cluster_legend") as sub:
                sub.attr(label="Legend", color="black", style="dashed")

                # Explicit ellipse node for Condition
                sub.node(
                    "legend_condition",
                    label="Condition",
                    shape="ellipse",
                    style="filled",
                    fillcolor=entity_colors["Condition"],
                )

                # Table-style nodes for other entity types (rectangle types)
                for entity_type in [
                    "Study",
                    "StudyEvent",
                    "Form",
                    "ItemGroup",
                    "Item",
                    "Method",
                    "CodeList",
                    "CodeListItem",
                ]:
                    color = entity_colors.get(entity_type, "#FFFFFF")
                    sub.node(
                        f"legend_{entity_type}",
                        label=f'''<
                            <TABLE BORDER="0" CELLBORDER="0" CELLPADDING="2">
                            <TR>
                                <TD BGCOLOR="{color}" WIDTH="20" HEIGHT="20"></TD>
                                <TD>{entity_type}</TD>
                            </TR>
                            </TABLE>
                        >''',
                        shape="plaintext",
                    )
        except Exception as e:
            logging.error(f"Error creating legend: {e}")

        try:
            dot.render(output_file, format="svg", cleanup=True)
        except Exception as e:
            logging.error(f"Error rendering diagram: {e}")
    except Exception as e:
        logging.error(f"Unexpected error in generate_er_diagram: {e}")
