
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
                        ${generateInput('Mã CAS <span class="text-danger">*</span>', 'CAS', 'text', true, data.CAS, 'Nhập mã CAS', '<i class="fas fa-vial text-primary"></i>')}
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
                        <button type="button" class="btn btn-outline-secondary" data-dismiss="modal">
                            <i class="fas fa-times mr-2"></i> Hủy
                        </button>
                        <button type="submit" class="btn btn-success">
                            <i class="fas fa-save mr-2"></i> ${submitButton}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>`;
        }
function generateInput(label, name, type, required, value = '', placeholder = '', icon = '') {
    const safeValue = (type === 'number' && isNaN(value)) ? '' : value ?? '';

    return `
    <div class="form-group col-md-6">
        <label for="${name}">${label}</label>
        <div class="input-group">
            ${icon ? `<div class="input-group-prepend"><span class="input-group-text">${icon}</span></div>` : ''}
            <input type="${type}" id="${name}" name="${name}" class="form-control glass-input ${required ? 'is-required' : ''}"
                ${required ? 'required' : ''} value="${safeValue}" placeholder="${placeholder}">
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

    if (!isEdit) {
        // Nếu đang ở chế độ thêm => kiểm tra CAS
        $.ajax({
            url: '/GPDDK/GetGPDDKCas',
            type: 'POST',
            data: { Cas: casValue },
            success: function (res) {
                if (res?.data) {
                    $('#dynamicModal').modal('hide');
                    setTimeout(() => {
                        $('#modalContainer').html(buildModal('edit', res.data));
                        $('#dynamicModal').modal('show');
                        toastr.info("CAS đã tồn tại. Chuyển sang chỉnh sửa.");
                    }, 300);
                } else {
                    createGPDDK(formDataArray);
                }
            },
            error: function () {
                toastr.error("Không thể kiểm tra CAS");
            }
        });
    } else {
        updateGPDDK(formDataArray);
    }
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
    <div style="display: flex; flex-wrap: wrap; gap: 20px; justify-content: space-between; width: 100%;">
        <div style="flex: 1 1 240px; text-align: center;">
            <canvas id="resultChart" style="max-width: 100%; height: 220px;"></canvas>
        </div>

        <div style="flex: 2 1 400px;">
            <div style="font-size: 15px; line-height: 1.8;">
                <p><i class="fa-solid fa-circle-check" style="color:green;"></i> <strong>Thêm thành công:</strong> ${result.added} dòng</p>
                <p><i class="fa-solid fa-clone" style="color:#ffc107;"></i> <strong>CAS trùng:</strong> ${result.duplicates} dòng</p>
                <p><i class="fa-solid fa-triangle-exclamation" style="color:red;"></i> <strong>CAS lỗi:</strong> ${casErrorCount} dòng</p>
                ${casErrorCount > 0 ? `
                        <p>
                            <a href="#" onclick="toggleCasErrors(); return false;" style="color:#007bff; font-weight: 500;">
                                <i id="toggleIcon" class="fa-solid fa-angle-down"></i> Xem chi tiết lỗi
                            </a>
                        </p>` : ''}
            </div>
        </div>

        <div id="casErrorList" style="display:none; width:100%;">
            <table style="width:100%; border-collapse: collapse; font-size: 14px; margin-top: 10px;">
                <thead>
                    <tr style="background:#f8f9fa;">
                        <th style="border:1px solid #dee2e6; padding:6px;">#</th>
                        <th style="border:1px solid #dee2e6; padding:6px;">Dòng</th>
                        <th style="border:1px solid #dee2e6; padding:6px;">CAS</th>
                        <th style="border:1px solid #dee2e6; padding:6px;">Lỗi</th>
                    </tr>
                </thead>
                <tbody>
                    ${result.casErrors.map((e, i) =>
                        `<tr>
                                    <td style="border:1px solid #dee2e6; padding:6px;">${i + 1}</td>
                                    <td style="border:1px solid #dee2e6; padding:6px;">${e.Row}</td>
                                    <td style="border:1px solid #dee2e6; padding:6px;">${e.CAS}</td>
                                    <td style="border:1px solid #dee2e6; padding:6px; color:red;">${e.Error}</td>
                                </tr>`
                    ).join('')}
                </tbody>
            </table>
        </div>
    </div>
    `,
    width: 820,
    confirmButtonText: 'Đóng',
                didOpen: () => {
        setTimeout(() => {
            const canvas = document.getElementById('resultChart');
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;
            new Chart(ctx, {
                type: 'doughnut',
                data: {
                    labels: ['Thành công', 'CAS trùng', 'CAS lỗi'],
                    datasets: [{
                        data: [result.added, result.duplicates, casErrorCount],
                        backgroundColor: ['#a8e6a3', '#ffe066', '#ff6b6b']
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            });
        }, 100);
                }
            });
        }
