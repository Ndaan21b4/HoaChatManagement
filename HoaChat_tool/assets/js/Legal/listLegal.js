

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
                field: 'Base_Unit_of_Measure',
                title: 'Đơn vị tính cơ bản',
            }, {
                field: 'Unit_Price',
                title: 'Đơn giá',
            }, {
                field: 'Description_2',
                title: 'Mô tả hóa chất',

            }, {
                field: 'Actions',
                title: "Hành động",
                sortable: false,
                overflow: 'visible',
                autoHide: false,
                template: function (data) {
                    return '\
	                        <a href="/WareHouse/Edits/'+ data.Id + '" class="btn btn-sm btn-clean btn-icon mr-2" title="' + resources.edit + '">\
	                            <span class="svg-icon svg-icon-md">\
	                                <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="24px" height="24px" viewBox="0 0 24 24" version="1.1">\
	                                    <g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">\
	                                        <rect x="0" y="0" width="24" height="24"/>\
	                                        <path d="M8,17.9148182 L8,5.96685884 C8,5.56391781 8.16211443,5.17792052 8.44982609,4.89581508 L10.965708,2.42895648 C11.5426798,1.86322723 12.4640974,1.85620921 13.0496196,2.41308426 L15.5337377,4.77566479 C15.8314604,5.0588212 16,5.45170806 16,5.86258077 L16,17.9148182 C16,18.7432453 15.3284271,19.4148182 14.5,19.4148182 L9.5,19.4148182 C8.67157288,19.4148182 8,18.7432453 8,17.9148182 Z" fill="#000000" fill-rule="nonzero"\ transform="translate(12.000000, 10.707409) rotate(-135.000000) translate(-12.000000, -10.707409) "/>\
	                                        <rect fill="#000000" opacity="0.3" x="5" y="20" width="15" height="2" rx="1"/>\
	                                    </g>\
	                                </svg>\
	                            </span>\
	                        </a>\
	                        <a name="deleteWarehouse" id="delete' + data.Id + '" class="btn btn-sm btn-clean btn-icon" title="' + resources.delete + '">\
	                            <span class="svg-icon svg-icon-md">\
	                                <svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="24px" height="24px" viewBox="0 0 24 24" version="1.1">\
	                                    <g stroke="none" stroke-width="1" fill="none" fill-rule="evenodd">\
	                                        <rect x="0" y="0" width="24" height="24"/>\
	                                        <path d="M6,8 L6,20.5 C6,21.3284271 6.67157288,22 7.5,22 L16.5,22 C17.3284271,22 18,21.3284271 18,20.5 L18,8 L6,8 Z" fill="#000000" fill-rule="nonzero"/>\
	                                        <path d="M14,4.5 L14,4 C14,3.44771525 13.5522847,3 13,3 L11,3 C10.4477153,3 10,3.44771525 10,4 L10,4.5 L5.5,4.5 C5.22385763,4.5 5,4.72385763 5,5 L5,5.5 C5,5.77614237 5.22385763,6 5.5,6 L18.5,6 C18.7761424,6 19,5.77614237 19,5.5 L19,5 C19,4.72385763 18.7761424,4.5 18.5,4.5 L14,4.5 Z" fill="#000000" opacity="0.3"/>\
	                                    </g>\
	                                </svg>\
	                            </span>\
	                        </a>\
	                    ';
                },
            }, {
                field: 'Last_Date_Modified',
                title: 'Ngày chỉnh sửa cuối',
                autoHide: true,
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
                autoHide: true,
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

