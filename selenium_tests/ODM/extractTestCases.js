const cheerio = require('cheerio');
const fs = require('fs');

class extractTestCases {
    constructor() {}

    extractTestCasesFromHTML(htmlFilePath) {
        const html = fs.readFileSync(htmlFilePath, 'utf8');
        const $ = cheerio.load(html);
    
        const testCases = [];
    
        $('table').each((index, table) => {
            const previousTitle = $(table).prevAll('.table-title').first();
            const testCase = {
                testCaseID: previousTitle.text().trim(),
                testItems: []
            };

            $(table).find('tr').each((index, row) => {
                const columns = $(row).find('td');

                // Überprüfen Sie, ob mindestens ein Datenfeld in der Zeile vorhanden ist
                if (columns.length > 0) {
    
                    const testItem = {
                        counter: $(columns[0]).text(),
                        rootOID: $(columns[1]).text(),
                        questionText: $(columns[2]).text(),
                        answersText: $(columns[3]).text(),
                        dataType: $(columns[4]).text(),
                        codedValue: $(columns[5]).text(),
                        CodeList: $(columns[6]).text(),
                        methodOID: $(columns[7]).text(),
                        conditionOID: $(columns[8]).text()
                    };
        
                    testCase.testItems.push(testItem);
                }
            });
    
            testCases.push(testCase);
        });
        return testCases;
        //this.generateSeleniumTests(testCases);
    }

    getStudyEventSelector(studyEventOID) {
        return `#clinicaldata-study-event-panel-blocks a[oid="${studyEventOID}"]`;
    }

    getFormSelector(formOID) {
        return `#clinicaldata-form-panel-blocks a[oid="${formOID}"]`;
    }

    getItemGroupContentSelector(itemGroupContentOID) {
        return `#clinicaldata-content .item-group-content[item-group-content-oid="${itemGroupContentOID}"]`;
    }

    getItemFieldSelector(itemFieldOID) {
        return `#clinicaldata-content .item-field[item-field-oid="${itemFieldOID}"]`;
    }

}

module.exports = extractTestCases;
