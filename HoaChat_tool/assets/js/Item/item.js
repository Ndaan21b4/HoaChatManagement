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
    if (message.includes("LSX")) {
        localStorage.setItem("isLSXNoti", false);
        GetLSXNoti();
    }
    if (message.includes("Cutting")) {
        console.log("Dô cut nè")
        localStorage.setItem("isCutNotify", false);
        GetCutNotify();
    }
};

function select2() {
    $('#warehouse_select2, #warehouse_select2_validate,select[data-id="warehouse_select2"]').select2({
        placeholder: 'Chọn kho'
    });

    $('#machineStatus_select2, #machineStatus_select2_validate,select[data-id="machineStatus_select2"]').select2({
        placeholder: 'Chọn Trạng thái máy'
    });

    $('#routing_select2, #routing_select2_validate,select[data-id="routing_select2"]').select2({
        placeholder: 'Chọn mã QTCN'
    });

    $('#machineManufacturer_select2, #machineManufacturer_select2_validate,select[data-id="machineManufacturer_select2"]').select2({
        placeholder: 'Chọn mã QTCN'
    });

    $('#packManufacturer_select2, #packManufacturer_select2_validate,select[data-id="packManufacturer_select2"]').select2({
        placeholder: 'Chọn mã QTCN'
    });

    $('#qcManufacturer_select2, #qcManufacturer_select2_validate,select[data-id="qcManufacturer_select2"]').select2({
        placeholder: 'Chọn mã QTCN'
    });
}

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
                template: function (row) {
                    var output = '';
                    output += '<div style="cursor:pointer" class="font-weight-bolder text-primary mb-0">' + row.No_ + '</div>';

                    return output;
                },
            }, {
                field: 'No__2',
                title: 'Mã 2',
                width: 100,
                autoHide: false,
            }, {
                field: 'No__3',
                title: 'Mã 3',
                width: 100,
                autoHide: false,
            }, {
                field: 'Description',
                title: 'Mô tả',
                width: 100,
                autoHide: false,
            }, {
                field: 'Inventory',
                title: 'Tồn kho',
                width: 70,
                autoHide: false,
            }, {
                field: 'Production_BOM_No_',
                title: 'Mã BOM sản xuất',
                autoHide: true,
            }, {
                field: 'Search_Description',
                title: 'Mô tả tìm kiếm',
            }, {
                field: 'Routing_No_',
                title: 'Mã QTCN',

            }, {
                field: 'Base_Unit_of_Measure',
                title: 'Đơn vị tính cơ bản',
            }, {
                field: 'Unit_Price',
                title: 'Đơn giá',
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
            datatable.search($(this).val(), 'No_');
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

    //var detailModal = function () {
    //    datatableDetail = $('#datatableModal').KTDatatable({
    //        // datasource definition
    //        data: {
    //            type: 'remote',
    //            source: {
    //                read: {
    //                    url: '/productionschedule/ShowDetailList',
    //                },
    //            },
    //            pageSize: 10,
    //            serverPaging: true,
    //            serverFiltering: true,
    //            serverSorting: true
    //        },

    //        // layout definition
    //        layout: {
    //            /*scroll:true,*/
    //            scroll: true,
    //            height: 400,
    //            footer: false,
    //            icons: {
    //                rowDetail: {
    //                    expand: 'fa fa-caret-down',
    //                    collapse: 'fa fa-caret-right'
    //                }
    //            }
    //        },
    //        toolbar: {
    //            items: {
    //                pagination: {
    //                    pages: {
    //                        mobile: {
    //                            layout: 'compact'
    //                        },
    //                        tablet: {
    //                            layout: 'default',
    //                            pagesNumber: 3
    //                        },
    //                        desktop: {
    //                            layout: 'default',
    //                            pagesNumber: 5
    //                        }
    //                    }
    //                }
    //            }
    //        },
    //        // column sorting
    //        sortable: true,

    //        pagination: true,


    //        // columns definition
    //        columns: [{
    //            field: 'ItemNo_',
    //            title: 'Mã hàng',
    //            sortable: true,
    //            width: 100,
    //            autoHide: false,
    //            template: function (row) {
    //                var output = '';
    //                output += '<div style="cursor:pointer; word-break: break-all;" class="font-weight-bolder text-primary mb-0">' + row.ItemNo_ + '</div>';

    //                return output;
    //            },
    //        }, {
    //            field: 'Description',
    //            title: 'Mô tả',
    //            autoHide: false,
    //        }, {
    //            field: 'Quantity',
    //            title: 'Số lượng',
    //            width: 79,
    //            autoHide: false,
    //        }, {
    //            field: 'Unit_of_Measure_Code',
    //            title: 'Mã đơn vị tính',
    //            autoHide: false,
    //        }, {
    //            field: 'Finished_Quantity',
    //            title: 'SL hoàn thành',
    //            autoHide: false,
    //        }, {
    //            field: 'Actions',
    //            title: 'Hành động',
    //            overflow: 'visible',
    //            sortable: false,
    //            autoHide: false,
    //            width: 70,
    //            template: function (row) {
    //                return `<div class="dropdown dropdown-inline" >
    //                <button type="button" class="btn btn-light-primary btn-icon btn-sm" id="dropdownMenuButton" data-toggle="dropdown" aria-haspopup="true" aria-expanded="false">
				//					<i class="la la-cog"></i>
				//				</button>
    //                <div class="dropdown-menu" aria-labelledby="dropdownMenuButton">
    //                    <ul class="navi flex-column navi-hover py-2">
    //                        <li class="navi-header font-weight-bolder text-dark font-size-xs text-primary pb-2">
    //                            Chọn hành động
    //                        </li>
    //                        <li class="navi-item" onClick="DetailItem('${row.No_}')">
    //                            <a class="navi-link" >
    //                                <span class="navi-icon"><i class="flaticon-more"></i></span>
    //                                <span class="navi-text font-weight-bold text-info">Chi tiết</span>
    //                            </a>
    //                        </li>
    //                        <li class="navi-item" data-detail="${row.No_}" name="detailBtn">
    //                            <a class="navi-link" >
    //                                <span class="navi-icon"><i class="la la-check-circle-o"></i></span>
    //                                <span class="navi-text font-weight-bold text-primary">Danh sách phiếu quét</span>
    //                            </a>
    //                        </li>
    //                            <li class="navi-item" data-approveBtn="${row.No_}" name="approveBtn">
    //                            <a class="navi-link" >
    //                                <span class="navi-icon"><i class="la la-edit"></i></span>
    //                                <span class="navi-text font-weight-bold text-success">Duyệt phiếu nhập</span>
    //                            </a>
    //                        </li>
    //                            <li class="navi-item" data-deletePuchase="${row.No_}" name="deletePuchase">
    //                            <a class="navi-link" >
    //                                <span class="navi-icon"><i class="la la-remove"></i></span>
    //                                <span class="navi-text font-weight-bold text-danger">Xóa phiếu nhập</span>
    //                            </a>
    //                        </li>
    //                        <li class="navi-item" data-printPO="${row.No_}" name="printPO">
    //                            <div class="navi-link" style="cursor: pointer">
    //                                <i class="fa-solid fa-print navi-icon"></i>
    //                                <span class="navi-text font-weight-bold text-warning">In phiếu nhập</span>
    //                            </div>
    //                        </li>
    //                    </ul>
    //                </div>
    //            </div>`;
    //            },
    //        }, {
    //            field: 'Remaining_Quantity',
    //            title: 'SL còn lại',
    //            autoHide: true,
    //        }, {
    //            field: 'Unit_Cost',
    //            title: 'Đơn giá vốn',
    //            autoHide: true,
    //        }, {
    //            field: 'Cost_Amount',
    //            title: 'Chi phí',
    //            autoHide: true,
    //        }, {
    //            field: 'Location_Code',
    //            title: 'Mã nhà kho',
    //            autoHide: true,
    //        }, {
    //            field: 'Routing_No_',
    //            title: 'Mã QTCN',
    //            autoHide: true,
    //        }, {
    //            field: 'Starting_Date_Time',
    //            title: 'Ngày giờ bắt đầu',
    //            template: function (row) {
    //                // Assuming the date comes in the format: /Date(1728361938197)/
    //                var dateStr = row.Starting_Date_Time;

    //                // Extract the timestamp from /Date(XXXXXX)/
    //                var timestamp = parseInt(dateStr.replace('/Date(', '').replace(')/', ''), 10);

    //                // Create a new Date object from the timestamp
    //                var date = new Date(timestamp);

    //                // Format the date as 'dd/MM/yyyy'
    //                var formattedDate = date.toLocaleDateString('en-GB', {
    //                    year: 'numeric',
    //                    month: '2-digit',
    //                    day: '2-digit',
    //                });

    //                // Format the time as 'hh:mm AM/PM'
    //                var formattedTime = date.toLocaleTimeString('en-US', {
    //                    hour: '2-digit',
    //                    minute: '2-digit',
    //                    hour12: true, // Enable 12-hour format with AM/PM
    //                });

    //                // Combine date and time
    //                var formattedDateTime = `${formattedDate} ${formattedTime}`;

    //                return `<div class="font-weight-bolder text-primary mb-0">${formattedDateTime}</div>`;

    //            },
    //        }],
    //    });
    //}

    //var location = function () {
    //    $.ajax({
    //        url: '/ProductionSchedule/GetLocationList',
    //        type: 'get',
    //        success: function (data) {
    //            var div = `<select class="form-control select2" id="warehouse_select2" name="param" data-size="5">
    //                            <option value="*" data-tokens="">Tất cả</option>`;
    //            data.location.forEach((e) => {
    //                div += `<option value="${e.Code}" data-tokens="${e.Name}">${e.Code}</option>`
    //            })
    //            div += `</select>`
    //            $("#warehouseSelect").append(div);
    //            select2();
    //            modalDemos();
    //        },
    //        error: function (data) {
    //            toastr.error('Lỗi.');
    //        }
    //    })
    //}

    //var Machine_Status = function () {
    //    $.ajax({
    //        url: '/ProductionSchedule/GetMachineStatusList',
    //        type: 'get',
    //        success: function (data) {
    //            var div = `<select class="form-control select2" id="machineStatus_select2" name="machineStatus" data-size="5">
    //                            <option value="*">Tất cả</option>`;
    //            data.location.forEach((e) => {
    //                div += `<option value="${e.Description}" data-tokens="${e.Code}">${e.Description}</option>`
    //            })
    //            div += `</select>`
    //            $("#machineStatusSelect").append(div);
    //            select2();
    //        },
    //        error: function (data) {
    //            toastr.error('Lỗi.');
    //        }
    //    })
    //}

    //var Routing = function () {
    //    $.ajax({
    //        url: '/ProductionSchedule/GetRoutingList',
    //        type: 'get',
    //        success: function (data) {
    //            var div = `<select class="form-control select2" id="routing_select2" name="routing" data-size="5">`;
    //            div += '<option value="*">Tất cả</option>'
    //            data.routing.forEach((e) => {
    //                var res = e;
    //                if (e == "") {
    //                    res = "Empty"
    //                }
    //                div += `<option value="${res}">${res}</option>`
    //            })
    //            div += `</select>`
    //            $("#routingSelect").append(div);
    //            select2();
    //        },
    //        error: function (data) {
    //            toastr.error('Lỗi.');
    //        }
    //    })
    //}

    //var MachineManufacturer = function () {
    //    $.ajax({
    //        url: '/ProductionSchedule/GetMachineManufacturerList',
    //        type: 'get',
    //        success: function (data) {
    //            var div = `<select class="form-control select2" id="machineManufacturer_select2" name="machineManufacturer" data-size="5">`;
    //            div += '<option value="*">Tất cả</option>'
    //            data.routing.forEach((e) => {
    //                var res = e;
    //                if (e == "") {
    //                    res = "Empty"
    //                }
    //                div += `<option value="${res}">${res}</option>`
    //            })
    //            div += `</select>`
    //            $("#machineManufacturerSelect").append(div);
    //            select2();
    //        },
    //        error: function (data) {
    //            toastr.error('Lỗi.');
    //        }
    //    })
    //}

    //var QCManufacturer = function () {
    //    $.ajax({
    //        url: '/ProductionSchedule/GetQCManufacturerList',
    //        type: 'get',
    //        success: function (data) {
    //            var div = `<select class="form-control select2" id="qcManufacturer_select2" name="qcManufacturer" data-size="5">`;
    //            div += '<option value="*">Tất cả</option>'
    //            data.routing.forEach((e) => {
    //                var res = e;
    //                if (e == "") {
    //                    res = "Empty"
    //                }
    //                div += `<option value="${res}">${res}</option>`
    //            })
    //            div += `</select>`
    //            $("#qcManufacturerSelect").append(div);
    //            select2();
    //        },
    //        error: function (data) {
    //            toastr.error('Lỗi.');
    //        }
    //    })
    //}

    //var PackManufacturer = function () {
    //    $.ajax({
    //        url: '/ProductionSchedule/GetPackManufacturerList',
    //        type: 'get',
    //        success: function (data) {
    //            var div = `<select class="form-control select2" id="packManufacturer_select2" name="packManufacturer" data-size="5">`;
    //            div += '<option value="*">Tất cả</option>'
    //            data.routing.forEach((e) => {
    //                var res = e;
    //                if (e == "") {
    //                    res = "Empty"
    //                }
    //                div += `<option value="${res}">${res}</option>`
    //            })
    //            div += `</select>`
    //            $("#packManufacturerSelect").append(div);
    //            select2();
    //        },
    //        error: function (data) {
    //            toastr.error('Lỗi.');
    //        }
    //    })
    //}

    var Routing = function () {
        $.ajax({
            url: '/Item/GetRoutingList',
            type: 'get',
            success: function (data) {
                var div = `<select class="form-control select2" id="routing_select2" name="routing" data-size="5">`;
                div += '<option value="*">Tất cả</option>'
                data.routing.forEach((e) => {
                    var res = e;
                    if (e == "") {
                        res = "Empty"
                    }
                    div += `<option value="${res}">${res}</option>`
                })
                div += `</select>`
                $("#routingSelect").append(div);
                select2();
            },
            error: function (data) {
                toastr.error('Lỗi.');
            }
        })
    }

    var baseDemos = function () {
        var arrows;
        if (KTUtil.isRTL()) {
            arrows = {
                leftArrow: '<i class="la la-angle-right"></i>',
                rightArrow: '<i class="la la-angle-left"></i>'
            }
        } else {
            arrows = {
                leftArrow: '<i class="la la-angle-left"></i>',
                rightArrow: '<i class="la la-angle-right"></i>'
            }
        }

        $('#last_datetimepicker').datepicker({
            rtl: KTUtil.isRTL(),
            todayHighlight: true,
            orientation: "bottom left",
            templates: arrows,
            format: 'dd-mm-yyyy',
            todayBtn: "linked",
            clearBtn: true,
        });

        //$('#end_datetimepicker').datepicker({
        //    rtl: KTUtil.isRTL(),
        //    todayHighlight: true,
        //    orientation: "bottom left",
        //    templates: arrows,
        //    format: 'dd-mm-yyyy',
        //    todayBtn: "linked",
        //    clearBtn: true,
        //});

        //$('#due_datepicker').datepicker({
        //    rtl: KTUtil.isRTL(),
        //    todayHighlight: true,
        //    orientation: "bottom left",
        //    templates: arrows,
        //    format: 'dd-mm-yyyy',
        //    todayBtn: "linked",
        //    clearBtn: true,
        //});

        //$('#finish_datepicker').datepicker({
        //    rtl: KTUtil.isRTL(),
        //    todayHighlight: true,
        //    orientation: "bottom left",
        //    templates: arrows,
        //    format: 'dd-mm-yyyy',
        //    todayBtn: "linked",
        //    clearBtn: true,
        //});
    }


    return {
        init: function () {
            demo();
            baseDemos();
            //location();
            //Machine_Status();
            //detailModal();
            Routing();
            //MachineManufacturer();
            //PackManufacturer();
            //QCManufacturer();
        }
    }
}();

jQuery(document).ready(function () {
    Initialize.init();
});

toastr.options = {
    "closeButton": false,
    "debug": false,
    "newestOnTop": false,
    "progressBar": false,
    "positionClass": "toast-top-right",
    "preventDuplicates": false,
    "onclick": null,
    "showDuration": "300",
    "hideDuration": "1000",
    "timeOut": "5000",
    "extendedTimeOut": "1000",
    "showEasing": "swing",
    "hideEasing": "linear",
    "showMethod": "fadeIn",
    "hideMethod": "fadeOut"
};