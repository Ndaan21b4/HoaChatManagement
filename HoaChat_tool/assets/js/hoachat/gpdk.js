
    var datatable;
    let deleteId = null;
    const hsGroups = {
    '28': {name: 'Hoá chất vô cơ', color: '#e6ffe0', border: '#a8e6a3' },
    '29': {name: 'Hoá chất hữu cơ', color: '#e0f3ff', border: '#b3dfff' },
    '38': {name: 'Sản phẩm hoá học khác', color: '#fff3e0', border: '#ffcf9f' },
    '76': {name: 'Nhôm và sản phẩm từ nhôm', color: '#f5e6ff', border: '#cfb3ff' },
    '81': {name: 'Kim loại đặc biệt', color: '#fde2e2', border: '#f5a9a9' },
    '26': {name: 'Quặng, xỉ và tro', color: '#e0e7ff', border: '#aab6ff' }
        };

    function getHSGroupInfo(hsCode) {
            if (!hsCode) return {name: 'Không xác định', color: '#eee', border: '#ccc' };
    const groupKey = hsCode.substring(0, 2);
    return hsGroups[groupKey] || {name: 'Khác', color: '#f0f0f0', border: '#bbb' };
        }


    $(document).ready(function () {
        loadTable();
    setupExcelImport();

            $('#btnAdd').click(() => {
        $('#modalContainer').html(buildModal('create'));
    $('#dynamicModal').modal('show');
            });

    $('#CASSearch').on('keyup', function () {
        datatable.search($(this).val().toLowerCase(), 'CAS');
            });

    $('#generalSearch').on('keyup', function () {
        datatable.search($(this).val().toLowerCase(), 'generalSearch');
            });
        });







    function buildModal(mode = 'create', data = { }) {
            const isEdit = mode === 'edit';
    const title = isEdit ? '🛠 Chỉnh sửa chất đăng ký' : '➕ Thêm chất cần đăng ký';
    const submitButton = isEdit ? 'Cập nhật' : 'Thêm mới';

    return `
    <div class="modal fade" id="dynamicModal" tabindex="-1" role="dialog">
        <div class="modal-dialog modal-lg">
            <div class="modal-content">
                <form id="dynamicForm" novalidate>
                    <div class="modal-header">
                        <h5 class="modal-title">${title}</h5>
                        <button type="button" class="close" data-dismiss="modal">&times;</button>
                    </div>
                    <div class="modal-body row">
                        ${generateInput('Mã CAS <span class="text-danger">*</span>', 'CAS', 'number-symbol', true, data.CAS, 'Nhập mã CAS', '<i class="fas fa-vial text-primary"></i>')}
                        ${generateInput('Tên tiếng Việt', 'NameVn', 'text', true, data.NameVn, 'Nhập tên tiếng Việt', '<i class="fas fa-language text-success"></i>')}
                        ${generateInput('Tên tiếng Anh', 'NameUs', 'text', false, data.NameUs, 'Nhập tên tiếng Anh', '<i class="fas fa-globe text-info"></i>')}
                        ${generateInput('Mã HS', 'HSCode', 'text', true, data.HSCode, 'Nhập mã HS', '<i class="fas fa-barcode text-dark"></i>')}
                        ${generateInput('Công thức hóa học', 'CT', 'text', true, data.CT, 'VD: H2O, C6H6', '<i class="fas fa-flask text-warning"></i>')}
                        ${generateInput('Tiền chất', 'Precursor', 'text', false, data.Precursor, 'Nhập tiền chất nếu có', '<i class="fas fa-exclamation-triangle text-danger"></i>')}
                        ${generateInput('Giới hạn (kg/năm)', 'LimitOfYear', 'number', false, data.LimitOfYear, 'VD: 100', '<i class="fas fa-weight text-secondary"></i>')}
                        <div class="form-group col-md-12">
                            <label>📝 Ghi chú</label>
                            <textarea class="form-control glass-input" name="Note" rows="2" placeholder="Nhập ghi chú nếu có...">${data.Note || ''}</textarea>
                        </div>
                        <input type="hidden" name="STT" value="${data.STT || ''}" />
                    </div>
                    <div class="modal-footer">
                    <div class="d-flex justify-content-end gap-2">
                        <button type="button" class=" btn-danger me-2" data-dismiss="modal" style="border-radius:10px;  padding-right: 20px;">
                            <i class="fas fa-times mr-2"></i> Hủy
                        </button>
                        <button type="submit" class="btn btn-success">
                            <i class="fas fa-save mr-2"></i> ${submitButton}
                        </button>
                    </div>
                    </div>
                </form>
            </div>
        </div>
    </div>`;
        }
function generateInput(label, name, type, required, value = '', placeholder = '', icon = '') {
    const safeValue = (type === 'number' && isNaN(value)) ? '' : value ?? '';

    // Tùy chọn xử lý input hạn chế chữ cái
    let inputRestrictions = '';
    if (type === 'number-symbol') {
        inputRestrictions = `oninput="this.value = this.value.replace(/[a-zA-Z]/g, '')"`;
        type = 'text'; // vẫn dùng text để không bị chặn dấu -
    }

    return `
    <div class="form-group col-md-6">
        <label for="${name}">${label}</label>
        <div class="input-group">
            ${icon ? `<div class="input-group-prepend"><span class="input-group-text">${icon}</span></div>` : ''}
            <input type="${type}" id="${name}" name="${name}" class="form-control glass-input ${required ? 'is-required' : ''}"
                ${required ? 'required' : ''} ${inputRestrictions}
                value="${safeValue}" placeholder="${placeholder}">
        </div>
        <div class="invalid-feedback">Vui lòng nhập ${label.replace(/<[^>]*>/g, '')}.</div>
    </div>`;
}


$(document).on('submit', '#dynamicForm', function (e) {
    e.preventDefault();

    const form = this;
    if (!form.checkValidity()) {
        $(form).addClass('was-validated');
        return;
    }

    const formDataArray = $(this).serializeArray();
    const isEdit = !!formDataArray.find(x => x.name === 'STT' && x.value);
    const casValue = formDataArray.find(x => x.name === 'CAS')?.value?.trim();

    if (!casValue) {
        toastr.error("Mã CAS không được để trống");
        return;
    }

    $.ajax({
        url: '/gpddk/GetgpddkCas',
        type: 'POST',
        data: { Cas: casValue },
        success: function (res) {
            if (res?.data) {
                // CAS đã tồn tại → luôn chuyển sang chế độ chỉnh sửa
                $('#dynamicModal').modal('hide');
                setTimeout(() => {
                    $('#modalContainer').html(buildModal('edit', res.data));
                    $('#dynamicModal').modal('show');
                    toastr.info("CAS đã tồn tại. Chuyển sang chỉnh sửa.");
                }, 300);
            } else {
                // CAS chưa tồn tại
                if (isEdit) {
                    updateAvlCer(formDataArray);
                } else {
                    createAvlCer(formDataArray);
                }
            }
        },
        error: function () {
            toastr.error("Không thể kiểm tra CAS.");
        }
    });
});

    function createGPDDK(formDataArray) {
        $.post('/GPDDK/CreateGPDDK', $.param(formDataArray), function (res) {
            if (res.success) {
                toastr.success('Thêm mới thành công');
                $('#dynamicModal').modal('hide');
                datatable.reload();
            } else {
                toastr.error(res.message || 'Thêm thất bại');
            }
        }).fail(() => toastr.error('Lỗi kết nối'));
        }

    function updateGPDDK(formDataArray) {
        $.post('/GPDDK/UpdateGPDDK', $.param(formDataArray), function (res) {
            if (res.success) {
                toastr.success('Cập nhật thành công');
                $('#dynamicModal').modal('hide');
                datatable.reload();
            } else {
                toastr.error(res.message || 'Cập nhật thất bại');
            }
        }).fail(() => toastr.error('Lỗi kết nối'));
        }





    function loadTable() {
        datatable = $('#datatableItem').KTDatatable({
            data: {
                type: 'remote',
                source: {
                    read: { url: '/GPDDK/GetGPDDK', method: 'POST' }
                },
                pageSize: 10,
                serverPaging: true,
                serverFiltering: true,
                serverSorting: true,
                saveState: false
            },
            sortable: true,
            pagination: true,
            columns: [
                {
                    field: 'CAS',
                    title: 'CAS',
                    autoHide: false,
                    template: function (row) {
                        if (!row.CAS) return '';

                        const colors = ['#e0f3ff', '#e6ffe0', '#fff3e0', '#fde2e2', '#e0e7ff']; // bạn có thể thêm màu
                        const borderColors = ['#b3dfff', '#a8e6a3', '#ffcf9f', '#f5a9a9', '#aab6ff'];

                        return row.CAS.split(';').map((cas, i) => `
                                                            <span class="badge-cas" style="background-color: ${colors[i % colors.length]}; border: 1px solid ${borderColors[i % borderColors.length]};">
                                                                ${cas.trim()}
                                                            </span>
                                                        `).join(' ');
                    }
                },
                { field: 'NameVn', title: 'Tên tiếng Việt', textAlign: 'center', autoHide: true },
                { field: 'NameUs', title: 'Tên tiếng Anh', textAlign: 'center' },
                {
                    field: 'HSCode',
                    title: 'Mã số HS',
                    textAlign: 'center',
                    autoHide: false,
                    template: function (row) {
                        if (!row.HSCode) return '';

                        return row.HSCode.split(';').map((hs, i) => {
                            const group = getHSGroupInfo(hs.trim());
                            return `
                        <span class="badge-cas"
                              title="${group.name}"
                              style="background-color: ${group.color};
                                     border: 1px solid ${group.border};
                                     margin: 2px; display: inline-block;">
                            ${hs.trim()}
                        </span>
                    `;
                        }).join(' ');
                    }
                },
                { field: 'CT', title: 'Công thức hóa học', textAlign: 'start', autoHide: false },
                { field: 'Precursor', title: 'Tiền chất', textAlign: 'center' },
                { field: 'LimitOfYear', title: 'kg/năm', textAlign: 'center', autoHide: false, width: 60 },
                { field: 'Note', title: 'Ghi chú', textAlign: 'center' },
                {
                    field: 'Actions',
                    title: 'Thao tác',
                    sortable: false,
                    autoHide: false,
                    textAlign: 'center',
                    width: 120,
                    template: row => `
                                                            <a href="javascript:void(0);" class="btn btn-sm btn-clean btn-icon mr-2 edit-btn" title="Chỉnh sửa" data-id="${row.STT}">
                                                                <i class="fas fa-edit text-primary"></i>
                                                            </a>
                                                            <a href="javascript:void(0);" class="btn btn-sm btn-clean btn-icon delete-btn" title="Xóa" data-id="${row.STT}">
                                                                <i class="fas fa-trash-alt text-danger"></i>
                                                            </a>`
                }
            ]
        });
        }

    $(document).on('click', '.edit-btn', function () {
            const id = $(this).data('id');
    $.post('/GPDDK/GetGPDDKId', {id}, function (res) {
                if (res?.data) {
        $('#modalContainer').html(buildModal('edit', res.data));
    $('#dynamicModal').modal('show');
                } else {
        toastr.error("Không tìm thấy dữ liệu");
                }
            }).fail(() => toastr.error("Lỗi khi lấy dữ liệu"));
        });

$(document).on('click', '.delete-btn', function () {
    const id = $(this).data('id');
    if (!id) return;

    Swal.fire({
        title: 'Bạn có chắc chắn muốn xóa?',
        html: '<p style="font-size: 16px;">Khi xóa, <strong>tất cả dữ liệu liên quan</strong> sẽ không còn.</p>',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Xóa',
        cancelButtonText: 'Hủy'
    }).then((result) => {
        if (result.isConfirmed) {
            $.ajax({
                url: '/GPDDK/SoftDeleteGPDDK',
                type: 'POST',
                data: { id: id },
                beforeSend: function () {
                    Swal.fire({
                        title: 'Đang xử lý...',
                        text: 'Vui lòng đợi giây lát',
                        allowOutsideClick: false,
                        didOpen: () => Swal.showLoading()
                    });
                },
                success: function (res) {
                    Swal.close(); // Đóng loading

                    if (res.success) {
                        Swal.fire({
                            icon: 'success',
                            title: 'Xóa thành công',
                            text: res.message || 'Dữ liệu đã được xóa.',
                            timer: 2000,
                            showConfirmButton: false
                        });
                        datatable.reload();
                    } else {
                        Swal.fire({
                            icon: 'error',
                            title: 'Xóa thất bại',
                            text: res.message || 'Không thể xóa dữ liệu.'
                        });
                    }
                },
                error: function () {
                    Swal.close();
                    Swal.fire({
                        icon: 'error',
                        title: 'Lỗi hệ thống',
                        text: 'Không thể kết nối đến máy chủ.'
                    });
                }
            });
        }
    });
});



    function toggleCasErrors() {
            const list = document.getElementById('casErrorList');
    const icon = document.getElementById('toggleIcon');
    if (list.style.display === 'none') {
        list.style.display = 'block';
    icon.classList.remove('fa-angle-down');
    icon.classList.add('fa-angle-up');
            } else {
        list.style.display = 'none';
    icon.classList.remove('fa-angle-up');
    icon.classList.add('fa-angle-down');
            }
        }

    function setupExcelImport() {
        $('#btnAddExcell').click(() => $('#fileExcelHidden').click());

    $('#fileExcelHidden').on('change', function () {
                const file = this.files[0];
    if (!file) {
        toastr.warning("Chưa chọn file Excel.");
    return;
                }

    const formData = new FormData();
    formData.append("file", file);

    $.ajax({
        url: '/gpddk/ImportExcellGPDK',
    type: 'POST',
    data: formData,
    contentType: false,
    processData: false,
                    beforeSend: () => toastr.info("Đang xử lý..."),
                    success: (res) => {
                        if (res.success) {
        toastr.success(res.message || 'Thêm dữ liệu thành công!');
    showImportResult(res);
    datatable.reload();
                        } else {
        toastr.error("Lỗi: " + (res.message || 'Không rõ lỗi'));
                        }
                        $('#fileExcelHidden').val(''); // ✅ reset input file đúng cách

                    },
                    error: () => toastr.error("Có lỗi xảy ra trong quá trình upload file.")
                });
            });
        }
function showImportResult(result) {
    const casErrorCount = result.casErrors?.length || 0;

    Swal.fire({
        title: '<i class="fas fa-chart-pie" style="font-size: 20px; color:black;"></i> Kết quả thêm dữ liệu',
        html: `
    <div class="container-fluid">
        <div class="row">
            <!-- Chart bên trái -->
            <div class="col-md-6 text-center">
                <div id="ChartResult" style="width: 100%; height: 230px;"></div>
            </div>

            <!-- Kết quả bên phải -->
            <div class="col-md-6">
                <div style="font-size: 15px; line-height: 1.8;">
                    <p><i class="fa-solid fa-circle-check text-success"></i> <strong>Thêm thành công:</strong> ${result.added} dòng</p>
                    <p><i class="fa-solid fa-clone text-warning"></i> <strong>CAS trùng:</strong> ${result.duplicates} dòng</p>
                    <p><i class="fa-solid fa-triangle-exclamation text-danger"></i> <strong>CAS lỗi:</strong> ${casErrorCount} dòng</p>
                    ${casErrorCount > 0 ? `
                        <p>
                            <a href="#" onclick="toggleCasErrors(); return false;" class="text-primary fw-medium">
                                <i id="toggleIcon" class="fa-solid fa-angle-down"></i> Xem chi tiết lỗi
                            </a>
                        </p>` : ''}
                </div>
            </div>
        </div>

        <!-- Danh sách lỗi CAS -->
        ${casErrorCount > 0 ? `
        <div class="row mt-3" id="casErrorList" style="display:none;">
            <div class="col-12">
                <table class="table table-bordered table-sm table-hover">
                    <thead class="table-light">
                        <tr>
                            <th>#</th>
                            <th>Dòng</th>
                            <th>CAS</th>
                            <th>Lỗi</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${result.casErrors.map((e, i) =>
            `<tr>
                                <td>${i + 1}</td>
                                <td>${e.Row}</td>
                                <td>${e.CAS}</td>
                                <td class="text-danger">${e.Error}</td>
                            </tr>`
        ).join('')}
                    </tbody>
                </table>
            </div>
        </div>` : ''}
    </div>
`,
        width: 820,
        confirmButtonText: 'Đóng',
        didOpen: () => {
            const options = {
                chart: {
                    type: 'donut',
                    height: 230
                },
                labels: ['Thành công', 'CAS trùng', 'CAS lỗi'],
                series: [result.added, result.duplicates, casErrorCount],
                colors: ['#28a745', '#ffc107', '#dc3545'],
                dataLabels: {
                    enabled: true
                },
                legend: {
                    position: 'bottom'
                }
            };

            const chart = new ApexCharts(document.querySelector("#ChartResult"), options);
            chart.render();
        }
    });
}
