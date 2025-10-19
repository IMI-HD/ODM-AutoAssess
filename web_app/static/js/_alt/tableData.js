function saveTableToServer() {
    var methodTableData = gatherTableData('#method-defs table tr');
    var conditionTableData = gatherTableData('#condition-defs table tr');

    var methodDataObjects = mapTableDataToObjects(methodTableData, ["Item", "OID", "Name", "Type", "Description", "FormalExpression", "InUseStatus"]);
    var conditionDataObjects = mapTableDataToObjects(conditionTableData, ["Item", "OID", "Name", "Description", "FormalExpression", "InUseStatus"]);

    var xhr = new XMLHttpRequest();
    xhr.open("POST", "/update_formal_expression", true);
    xhr.setRequestHeader("Content-Type", "application/json;charset=UTF-8");
    xhr.onreadystatechange = function () {
        if (xhr.readyState == 4) {
            if (xhr.status == 200) {
                console.log("Table data saved successfully.");
            } else {
                console.error("Error saving table data:", xhr.statusText);
            }
        }
    };
    xhr.send(JSON.stringify({ methodTable: methodDataObjects, conditionTable: conditionDataObjects }));
}

function gatherTableData(tableSelector) {
    var tableRows = document.querySelectorAll(tableSelector);
    var tableData = [];

    tableRows.forEach(function (row) {
        var rowData = [];
        row.querySelectorAll('td').forEach(function (cell) {
            rowData.push(cell.textContent.trim());
        });
        if (rowData.length > 0) {
            tableData.push(rowData);
        }
    });

    return tableData;
}

function mapTableDataToObjects(tableData, keys) {
    return tableData.map(function (row) {
        return keys.reduce(function (obj, key, index) {
            obj[key] = row[index] || "";
            return obj;
        }, {});
    });
}
