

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
                        url: '/Legal/ShowList',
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
                field: 'Name',
                title: 'Tên giấy tờ',
                sortable: true,
                width: 100,
                autoHide: false,
            }, {
                field: 'Effect',
                title: 'hiệu lực',
                autoHide: true,
                template: function (row) {
                    var formattedDate = convertDate(row.Effect)

                    return `<div class="font-weight-bolder text-success mb-0">${formattedDate}</div>`;  // Example output: '10/08/2024'
                },
            }, {
                field: 'Status',
                title: 'Trạng thái',
                width: 100,
                autoHide: false,
                template: function (row) {
                    var status = row.Status ? "Đang sử dụng" : "Không còn sử dụng";
                    var color = row.Status ? "text-success" : "text-danger";
                    var output = '';
                    output += '<div style="cursor:pointer" class="font-weight-bolder ' + color + ' mb-0">' + status + '</div>';

                    return output;
                },
            }, {
                field: 'han',
                title: 'Thời hạn',
                width: 100,
                autoHide: false,
                sortable: false,
                template: function (row) {
                    var dateNow = getToday_ddmmyyyy();
                    var effect = convertDate(row.Effect);
                    var han = daysBetween(dateNow, effect)
                    var color = dateNow > effect ? "text-danger" : "text-primary"
                    var output = '';
                    output += '<div style="cursor:pointer" class="font-weight-bolder ' + color + ' mb-0">' + (color == "text-danger" ? "Quá hạn" : "Còn") + ' ' + han + ' ngày</div>';

                    return output;
                },
            }, {
                field: 'Place_of_issue',
                title: 'Nơi cấp',
                width: 100,
                autoHide: false,
                template: function (row) {
                    var output = '';
                    output += '<div style="cursor:pointer" class="font-weight-bolder text-primary mb-0">' + row.Place_of_issue + '</div>';

                    return output;
                },
            }, {
                field: 'Manager',
                width: 150,
                title: 'Người quản lý',
                autoHide: true,
            }, {
                field: 'OriginalPath',
                title: 'Bản lưu gốc',
                autoHide: true,
            }, {
                field: 'CopyPath',
                title: 'Bản sao lưu',
                autoHide: true,
            }, {
                field: 'Actions',
                title: "Hành động",
                sortable: false,
                overflow: 'visible',
                autoHide: false,
                template: function (data) {
                    return '\
                             <a href="'+ data.AttackFile +'.zip" class="btn btn-sm btn-clean btn-icon mr-2" title="Tải giấy tờ">\
	                           <i class="icon-xl la la-file-download"></i>\
	                        </a>\
	                        <a href="/WareHouse/Edits/'+ data.Id + '" class="btn btn-sm btn-clean btn-icon mr-2" title="">\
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
	                        <a name="delete" id="delete' + data.ID + '" class="btn btn-sm btn-clean btn-icon" title="">\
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
                field: 'CreateDate',
                title: 'Ngày tạo',
                autoHide: true,
                template: function (row) {
                    var formattedDate = convertDate(row.CreateDate)

                    return `<div class="font-weight-bolder text-success mb-0">${formattedDate}</div>`;  // Example output: '10/08/2024'
                },
            },
            {
                field: 'CreateBy',
                title: 'Người tạo',
                autoHide: true,
            }, {
                field: 'ModifyDate',
                title: 'Ngày sửa',
                autoHide: true,
                template: function (row) {
                    var formattedDate = convertDate(row.ModifyDate)

                    return `<div class="font-weight-bolder text-success mb-0">${formattedDate}</div>`;  // Example output: '10/08/2024'
                },
            },
            {
                field: 'ModifyBy',
                title: 'Người sửa',
                autoHide: true,
            },
            {
                field: 'Notification_period_value',
                title: 'Giá trị thông báo',
                autoHide: true,
            },
            {
                field: 'Notification_period_unit',
                title: 'Đơn vị thông báo',
                autoHide: true,
            },
            {
                field: 'Communication',
                title: 'Loại thông báo',
                autoHide: true,
            }],
        });

        $('#kt_datatable_search_query').keyup(function (e) {
            datatable.search($(this).val(), 'Name');
        });

        $('#searchDescription').keyup(function (e) {
            datatable.search($(this).val(), 'Search_Description');
        });
        $(document).on('click', '[name="delete"]', function (e) {
            var id = $(this).attr('id').substring(6);
            Swal.fire({
                title: 'Bạn có chắc chắn muốn xóa?',
                text: "Bạn sẽ không thể khôi phục lại dữ liệu này!",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#3085d6',
                cancelButtonColor: '#d33',
                confirmButtonText: 'Có, xóa nó!'
            }).then((result) => {
                if (result.isConfirmed) {
                    $.ajax({
                        url: '/Legal/Delete/' + id,
                        type: 'POST',
                        success: function (response) {
                            if (response.code == 200) {
                                toastr.success(response.msg);
                                datatable.reload();
                            } else {
                                toastr.error(response.msg);
                            }
                        },
                        error: function () {
                            toastr.error('Đã xảy ra lỗi khi xóa dữ liệu.');
                        }
                    });
                }
            });
        })
        function convertDate(dateStr) {
            // Assuming the date comes in the format: /Date(1728361938197)/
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
            return formattedDate;
        }

        function getToday_ddmmyyyy() {
            const today = new Date();
            const dd = String(today.getDate()).padStart(2, '0');
            const mm = String(today.getMonth() + 1).padStart(2, '0'); // Tháng bắt đầu từ 0
            const yyyy = today.getFullYear();
            return `${dd}/${mm}/${yyyy}`;
        }
        function daysBetween(date1Str, date2Str) {
            const [d1, m1, y1] = date1Str.split('/').map(Number);
            const [d2, m2, y2] = date2Str.split('/').map(Number);

            const date1 = new Date(y1, m1 - 1, d1); // Tháng tính từ 0
            const date2 = new Date(y2, m2 - 1, d2);

            const diffTime = Math.abs(date2 - date1);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            return diffDays;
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

