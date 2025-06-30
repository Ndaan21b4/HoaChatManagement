"use strict"

var connection = $.connection.notificationHub;

var datatable;

$.connection.hub.start().done(function () {

});

connection.client.notify = function (message) {
    if (message == "Item") {
        toastr.success("Dữ liệu đã được cập nhật!");
        // Example: Refresh datatable
        datatable.reload();
        localStorage.setItem("isNotify", false);
    }
};

var Initialize = function () {
    var demo = function () {

        datatable = $('#datatableItem').KTDatatable({
            // datasource definition
            data: {
                type: 'remote',
                source: {
                    read: {
                        url: '/Item/ShowList',
                    },
                },
                pageSize: 10,
                serverPaging: true,
                serverFiltering: true,
                serverSorting: true
            },

            // layout definition
            layout: {
                /*scroll:true,*/
                minHeight: 500,
                footer: false,
                icons: {
                    rowDetail: {
                        expand: 'fa fa-caret-down',
                        collapse: 'fa fa-caret-right'
                    }
                }
            },
            toolbar: {
                items: {
                    pagination: {
                        pages: {
                            mobile: {
                                layout: 'compact'
                            },
                            tablet: {
                                layout: 'default',
                                pagesNumber: 3
                            },
                            desktop: {
                                layout: 'default',
                                pagesNumber: 5
                            }
                        }
                    }
                }
            },
            // column sorting
            sortable: true,

            pagination: true,


            // columns definition
            columns: [{
                field: 'No_',
                title: 'Mã',
                sortable: true,
                width: 100,
                autoHide: false,
            }, {
                field: 'No__2',
                title: 'Mã số CAS',
                width: 100,
                autoHide: false,
                template: function (row) {
                    var output = '';
                    output += '<div style="cursor:pointer" class="font-weight-bolder text-primary mb-0">' + row.No__2 + '</div>';

                    return output;
                },
            }, {
                field: 'Inventory',
                title: 'Tồn kho',
                width: 70,
                autoHide: false,
            }, {
                field: 'Last_Date_Modified',
                title: 'Ngày chỉnh sửa cuối',
                template: function (row) {
                    // Assuming the date comes in the format: /Date(1728361938197)/
                    var dateStr = row.Last_Date_Modified;
                    // Extract the timestamp from /Date(XXXXXX)/
                    var timestamp = parseInt(dateStr.replace('/Date(', '').replace(')/', ''), 10);

                    // Create a new Date object from the timestamp
                    var date = new Date(timestamp);

                    // Format the date (e.g., 'MM/DD/YYYY')
                    var formattedDate = date.toLocaleDateString('en-GB', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                    });

                    return `<div class="font-weight-bolder text-success mb-0">${formattedDate}</div>`;  // Example output: '10/08/2024'
                },
            }, {
                field: 'Base_Unit_of_Measure',
                title: 'Đơn vị tính cơ bản',
            }, {
                field: 'Unit_Price',
                title: 'Đơn giá',
            },{
                field: 'Description_2',
                title: 'Mô tả hóa chất',
            },
            {
                field: 'Description',
                title: 'Mô tả',
                width: 100,
                autoHide: true,
            },
            {
                field: 'Search_Description',
                title: 'Mô tả tìm kiếm',
            }],
        });


        $(document).on('change', '#warehouseSelect', function () {
            var warehouse = document.getElementById('select2-warehouse_select2-container').textContent
            if (warehouse == "Tất cả")
                warehouse = "";
            datatable.search(warehouse, 'locationCode');
        });

        $(document).on('change', '#routingSelect', function () {
            var routing = document.getElementById('select2-routing_select2-container').textContent
            if (routing == "Tất cả")
                routing = "";
            datatable.search(routing, 'Routing_No_');
        });

        $(document).on('change', '#machineStatusSelect', function () {
            var machineStatus = document.getElementById('select2-machineStatus_select2-container').textContent
            var statusList = [
                { code: 0, description: 'Da duyet', color: "success" },
                { code: 1, description: 'Da len ke hoach SX', color: "info" },
                { code: 2, description: 'Da dat NVL', color: "teal" },
                { code: 3, description: 'Dang SX', color: "warning" },
                { code: 4, description: 'Hoan thanh', color: "primary" },
                { code: 5, description: 'Chua co NVL', color: "danger" },
                { code: 6, description: 'Chua co may', color: "pink" },
                { code: 7, description: 'MMTB hu', color: "gray-dark" },
                { code: 8, description: 'Dang QC', color: "purple" },
                { code: 9, description: 'Thieu nhan cong', color: "orange" }
            ];

            var status = statusList.find(item => item.description === machineStatus); // Find the matching status
            var request = machineStatus == "Tất cả" ? "" : status.code.toString();
            datatable.search(request, 'machineStatus');
        });

        $('#kt_datatable_search_query').keyup(function (e) {
            datatable.search($(this).val(), 'No__2');
        });

        $('#searchDescription').keyup(function (e) {
            datatable.search($(this).val(), 'Search_Description');
        });

        $("#last_datetimepicker").on("change", function () {
            var lastDateTime = $("#last_datetimepicker").val();
            if (lastDateTime != "") {
                lastDateTime = FormatDateRequest(lastDateTime)
            }
            datatable.search(lastDateTime, 'Last_Date_Modified');
        })


        function FormatDateRequest(date) {
            const [day, month, year] = date.split('-').map(Number); // Convert to numbers
            date = new Date(year, month - 1, day + 1); // Create a Date object (month is 0-based)

            date = date.toISOString().split('T')[0];
            return date;
        }

        function parseJsonDate(jsonDate) {
            const timestamp = jsonDate.match(/\d+/)[0];


            const date = new Date(parseInt(timestamp));


            const formattedDate = date.getDate() + '/' + (date.getMonth() + 1) + '/' + date.getFullYear();

            return formattedDate;
        }

    };



    return {
        init: function () {
            demo();

        }
    }
}();

jQuery(document).ready(function () {
    Initialize.init();
});

