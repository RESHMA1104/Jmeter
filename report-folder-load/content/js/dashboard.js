/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 40.54054054054054, "KoPercent": 59.45945945945946};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.125, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.0, 500, 1500, "/web/index.php/auth/login-8"], "isController": false}, {"data": [0.0, 500, 1500, "/web/index.php/auth/validate-66-0"], "isController": false}, {"data": [0.0, 500, 1500, "TC_01_Launch"], "isController": true}, {"data": [0.0, 500, 1500, "/web/index.php/auth/validate-66-1"], "isController": false}, {"data": [0.0, 500, 1500, "/web/index.php/auth/validate-66"], "isController": false}, {"data": [0.0, 500, 1500, "/web/index.php/auth/validate-33"], "isController": false}, {"data": [0.14285714285714285, 500, 1500, "TC_01_Login"], "isController": true}, {"data": [1.0, 500, 1500, "TC_02_Time"], "isController": false}, {"data": [1.0, 500, 1500, "TC_02_Recruitment"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 37, 22, 59.45945945945946, 20877.37837837838, 0, 258626, 1012.0, 38557.600000000086, 196389.2000000001, 258626.0, 0.11799748697243961, 0.11746181425919903, 0.05799902871325335], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["/web/index.php/auth/login-8", 14, 9, 64.28571428571429, 12045.714285714286, 682, 32140, 1243.0, 32090.0, 32140.0, 32140.0, 0.05855658029571073, 0.05945518853127549, 0.042316278729322206], "isController": false}, {"data": ["/web/index.php/auth/validate-66-0", 1, 0, 0.0, 32364.0, 32364, 32364, 32364.0, 32364.0, 32364.0, 32364.0, 0.030898529230008655, 0.04628744515511062, 0.03126062136942282], "isController": false}, {"data": ["TC_01_Launch", 14, 9, 64.28571428571429, 12045.714285714286, 682, 32140, 1243.0, 32090.0, 32140.0, 32140.0, 0.059493202901568495, 0.060406184530917346, 0.04299313490933661], "isController": true}, {"data": ["/web/index.php/auth/validate-66-1", 1, 0, 0.0, 30964.0, 30964, 30964, 30964.0, 30964.0, 30964.0, 30964.0, 0.032295569047926624, 0.07102502099211988, 0.03037171190737631], "isController": false}, {"data": ["/web/index.php/auth/validate-66", 5, 4, 80.0, 15714.2, 801, 63332, 1017.0, 63332.0, 63332.0, 63332.0, 0.039115060863034706, 0.06259173704118033, 0.03994014417811434], "isController": false}, {"data": ["/web/index.php/auth/validate-33", 2, 2, 100.0, 6912.0, 1021, 12803, 6912.0, 12803.0, 12803.0, 12803.0, 0.022080173108557172, 0.042014860646507474, 0.011169462568586539], "isController": false}, {"data": ["TC_01_Login", 14, 11, 78.57142857142857, 36805.92857142857, 0, 258626, 400.5, 224050.0, 258626.0, 258626.0, 0.04490144133626689, 0.03786679867155879, 0.019619323976728227], "isController": true}, {"data": ["TC_02_Time", 1, 0, 0.0, 0.0, 0, 0, 0.0, 0.0, 0.0, 0.0, Infinity, NaN, NaN], "isController": false}, {"data": ["TC_02_Recruitment", 4, 0, 0.0, 0.0, 0, 0, 0.0, 0.0, 0.0, 0.0, 0.05157164590907919, 0.0, 0.0], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["500/Internal Server Error", 13, 59.09090909090909, 35.13513513513514], "isController": false}, {"data": ["Non HTTP response code: java.net.SocketException/Non HTTP response message: Socket closed", 2, 9.090909090909092, 5.405405405405405], "isController": false}, {"data": ["Response was null", 5, 22.727272727272727, 13.513513513513514], "isController": false}, {"data": ["Non HTTP response code: java.net.SocketException", 2, 9.090909090909092, 5.405405405405405], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 37, 22, "500/Internal Server Error", 13, "Response was null", 5, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Socket closed", 2, "Non HTTP response code: java.net.SocketException", 2, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["/web/index.php/auth/login-8", 14, 9, "500/Internal Server Error", 9, "", "", "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": ["/web/index.php/auth/validate-66", 5, 4, "500/Internal Server Error", 3, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Socket closed", 1, "", "", "", "", "", ""], "isController": false}, {"data": ["/web/index.php/auth/validate-33", 2, 2, "500/Internal Server Error", 1, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Socket closed", 1, "", "", "", "", "", ""], "isController": false}, {"data": ["TC_01_Login", 9, 7, "Response was null", 5, "Non HTTP response code: java.net.SocketException", 2, "", "", "", "", "", ""], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
