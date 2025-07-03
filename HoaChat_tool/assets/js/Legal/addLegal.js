
// Class definition
var KTContactsAdd = function () {
	// Base elements
	var _wizardEl;
	var _formEl;
	var _wizardObj;
	var _avatar;
	var _validations = [];
	var legal;
	var myDropzone4;
	var convertDate = {
		day: "Ngày",
		hour:"Giờ",
		week:"Tuần",
		month:"Tháng"
	}
	// Private functions
	var _initWizard = function () {
		// Initialize form wizard
		_wizardObj = new KTWizard(_wizardEl, {
			startStep: 1, // initial active step number
			clickableSteps: true,  // allow step clicking
		});
		// Validation before going to next page
		_wizardObj.on('change', function (wizard) {
			if (wizard.getStep() > wizard.getNewStep()) {
				return; // Skip if stepped back
			}

			// Validate form before change wizard step
			var validator = _validations[wizard.getStep() - 1]; // get validator for currnt step
			if (validator) {
				validator.validate().then(function (status) {
					if (status == 'Valid') {
						//review
						
						if (wizard.getStep() == 3) {
							setLegal()
								.then(legal => {
									var status = legal.Status != "true" ? "Không sử dụng" : "Sử dụng"
									var notification_period_unit = convertDate[legal.Notification_period_unit]
									$('td[name="reviewName"]').text(legal.Name)
									$('td[name="reviewEffect"]').text(legal.Effect)
									$('td[name="reviewPlace_of_issue"]').text(legal.Place_of_issue)
									$('td[name="reviewManager"]').text(legal.Manager)
									$('td[name="reviewStatus"]').text(status)
									$('td[name="reviewOriginalPath"]').text(legal.OriginalPath)
									$('td[name="reviewCopyPath"]').text(legal.CopyPath)
									$('td[name="reviewAttackFile"]').html(legal.filesInfo.join('<br>'))
									$('td[name="reviewNotification_period_value"]').text(legal.Notification_period_value)
									$('td[name="reviewNotification_period_unit"]').text(notification_period_unit)
									$('td[name="reviewCommunication"]').text(legal.Communication)
									// Gửi lên server tại đây nếu cần
								})
								.catch(err => {
									toastr.error("Lỗi khi thu thập dữ liệu:", err);
								});
							/*$('td[name="reviewName"]').text()*/
						}
						wizard.goTo(wizard.getNewStep());

						KTUtil.scrollTop();
					} else {
						var text = "";
						switch (wizard.getStep()) {
							case 1:
								text = "thông tin giấy tờ pháp lý";
								break;
							case 2:
								text = "đường dẫn lưu trữ tệp";
								break;
							case 3:
								text = "cài đặt thông báo";
								break;
							default:
								text = ",Lỗi"
						}
						Swal.fire({
							text: "Xin lỗi, chưa nhập đầy đủ " + text,
							icon: "error",
							buttonsStyling: false,
							confirmButtonText: "Tiếp tục nhập!",
							customClass: {
								confirmButton: "btn font-weight-bold btn-light"
							}
						}).then(function () {
							KTUtil.scrollTop();
						});
					}
				});
			}

			return false;  // Do not change wizard step, further action will be handled by he validator
		});

		// Change event
		_wizardObj.on('changed', function (wizard) {
			KTUtil.scrollTop();
		});

		// Submit event
		_wizardObj.on('submit', function (wizard) {
			Swal.fire({
				text: "Vui lòng xác nhận việc gửi biểu mẫu.",
				icon: "success",
				showCancelButton: true,
				buttonsStyling: false,
				confirmButtonText: "Xác nhận!",
				cancelButtonText: "hủy",
				customClass: {
					confirmButton: "btn font-weight-bold btn-primary",
					cancelButton: "btn font-weight-bold btn-default"
				}
			}).then(function (result) {
				if (result.value) {
					/*_formEl.submit();*/ // Submit form
					add();
				} else if (result.dismiss === 'cancel') {
					Swal.fire({
						text: "Biểu mẫu của bạn chưa được gửi!.",
						icon: "error",
						buttonsStyling: false,
						confirmButtonText: "Tiếp tục!",
						customClass: {
							confirmButton: "btn font-weight-bold btn-primary",
						}
					});
				}
			});
		});
	}
	function add() {
		try {
			var files = myDropzone4.files;
			var formData = new FormData();
			// Thêm từng file
			for (var i = 0; i < files.length; i++) {
				formData.append("files", files[i]); // ⬅ đúng: append nhiều lần với cùng key
			}
            formData.append("legal", JSON.stringify(legal));
            $.ajax({
                url: '/legal/add', // Thay bằng URL server của bạn
                type: 'POST',
                data: formData,
                processData: false,  // Không xử lý dữ liệu (do là FormData)
                contentType: false,  // Không đặt content-type (do FormData tự xử lý)
                success: function (response) {
                    if (response.code == 200) {
						toastr.success(response.msg)
						$('#exampleModalSizeXL').modal('hide')
						datatable.reload();
						$('.dropzone-remove-all').click()
						_wizardObj.goTo(1);
						$('#kt_contact_add_form')[0].reset();
						
					} else {
						toastr.error(response.msg)
                    }
                },
                error: function (xhr, status, error) {
					toastr.error('Lỗi: ' + error);
                }
            });
        } catch (e) {
            toastr.error(e)
        }
    }

    function setLegal() {
		return new Promise((resolve, reject) => {
			try {
				var name = $('input[name="Name"]').val().trim();
				var effect = $('input[name="Effect"]').val();
				var place_of_issue = $('input[name="Place_of_issue"]').val().trim();
				var manager = $('input[name="Manager"]').val().trim();
				var st = $('input[name="Status"]:checked').val();
				var status = st != "on" ? false : true;
				var originalPath = $('input[name="OriginalPath"]').val().trim();
				var copyPath = $('input[name="CopyPath"]').val().trim();

				var filesInfo = myDropzone4.files.map(file => file.name);

				var notification_period_value = $('input[name="Notification_period_value"]').val().trim();
				var notification_period_unit = $('select[name="Notification_period_unit"] option:selected').val();

				var communication = $('input[name="Communication"]:checked').map(function () {
					return $(this).data('name');
				}).get();

			     legal = {
					Name: name,
					Effect: effect,
					Place_of_issue: place_of_issue,
					Manager: manager,
					Status: status,
					OriginalPath: originalPath,
					CopyPath: copyPath,
					filesInfo: filesInfo,
					Notification_period_value: notification_period_value,
					Notification_period_unit: notification_period_unit,
					Communication: communication.join(',')
				};
				resolve(legal);
			} catch (error) {
				toastr.error(error);
				reject(error);
			}
		});
	}

	var _initValidation = function () {
		// Init form validation rules. For more info check the FormValidation plugin's official documentation:https://formvalidation.io/

		// Step 1
		_validations.push(FormValidation.formValidation(
			_formEl,
			{
				fields: {
					Name: {
						validators: {
							notEmpty: {
								message: 'Chưa nhập tên giấy tờ'
							}
						}
					},
					Effect: {
						validators: {
							notEmpty: {
								message: 'Chưa nhập ngày hết hiệu lực'
							}
						}
					}
				},
				plugins: {
					trigger: new FormValidation.plugins.Trigger(),
					// Bootstrap Framework Integration
					bootstrap: new FormValidation.plugins.Bootstrap({
						//eleInvalidClass: '',
						eleValidClass: '',
					})
				}
			}
		));

		// Step 2
		_validations.push(FormValidation.formValidation(
			_formEl,
			{
				fields: {
					// Step 2
					OriginalPath: {
						validators: {
							notEmpty: {
								message: 'Chưa nhập đường dẫn chính'
							}
						}
					},
				},
				plugins: {
					trigger: new FormValidation.plugins.Trigger(),
					// Bootstrap Framework Integration
					bootstrap: new FormValidation.plugins.Bootstrap({
						//eleInvalidClass: '',
						eleValidClass: '',
					})
				}
			}
		));

		// Step 3
		_validations.push(FormValidation.formValidation(
			_formEl,
			{
				fields: {
					Notification_period_value: {
						validators: {
							notEmpty: {
								message: 'Chưa nhập giá trị thông báo'
							}
						}
					},
					Notification_period_unit: {
						validators: {
							notEmpty: {
								message: 'Chưa chọn đơn vị thông báo'
							}
						}
					},
				},
				plugins: {
					trigger: new FormValidation.plugins.Trigger(),
					// Bootstrap Framework Integration
					bootstrap: new FormValidation.plugins.Bootstrap({
						//eleInvalidClass: '',
						eleValidClass: '',
					})
				}
			}
		));
	}
	var demo2 = function () {
		// set the dropzone container id
		var id = '#AttackFile';

		// set the preview element template
		var previewNode = $(id + " .dropzone-item");
		previewNode.id = "";
		var previewTemplate = previewNode.parent('.dropzone-items').html();
		previewNode.remove();

	     myDropzone4 = new Dropzone(id, { // Make the whole body a dropzone
			url: "/upload", // Set the url for your upload script location
			parallelUploads: 5,
			previewTemplate: previewTemplate,
			maxFilesize: 25, // Max filesize in MB
			autoQueue: false, // Make sure the files aren't queued until manually added
			previewsContainer: id + " .dropzone-items", // Define the container to display the previews
			clickable: id + " .dropzone-select" // Define the element that should be used as click trigger to select files.
		});

		myDropzone4.on("addedfile", function (file) {
			// Hookup the start button
			file.previewElement.querySelector(id + " .dropzone-start").onclick = function () { myDropzone4.enqueueFile(file); };
			$(document).find(id + ' .dropzone-item').css('display', '');
			$(id + " .dropzone-upload, " + id + " .dropzone-remove-all").css('display', 'inline-block');
		});

		// Update the total progress bar
		myDropzone4.on("totaluploadprogress", function (progress) {
			$(this).find(id + " .progress-bar").css('width', progress + "%");
		});

		myDropzone4.on("sending", function (file) {
			// Show the total progress bar when upload starts
			$(id + " .progress-bar").css('opacity', '1');
			// And disable the start button
			file.previewElement.querySelector(id + " .dropzone-start").setAttribute("disabled", "disabled");
		});

		// Hide the total progress bar when nothing's uploading anymore
		myDropzone4.on("complete", function (progress) {
			var thisProgressBar = id + " .dz-complete";
			setTimeout(function () {
				$(thisProgressBar + " .progress-bar, " + thisProgressBar + " .progress, " + thisProgressBar + " .dropzone-start").css('opacity', '0');
			}, 300)

		});

	

		// Setup the button for remove all files
		document.querySelector(id + " .dropzone-remove-all").onclick = function () {
			$(id + " .dropzone-upload, " + id + " .dropzone-remove-all").css('display', 'none');
			myDropzone4.removeAllFiles(true);
		};

		// On all files completed upload
		myDropzone4.on("queuecomplete", function (progress) {
			$(id + " .dropzone-upload").css('display', 'none');
		});

		// On all files removed
		myDropzone4.on("removedfile", function (file) {
			if (myDropzone4.files.length < 1) {
				$(id + " .dropzone-upload, " + id + " .dropzone-remove-all").css('display', 'none');
			}
		});
	}


	return {
		// public functions
		init: function () {
		
			_wizardEl = KTUtil.getById('kt_contact_add');
			_formEl = KTUtil.getById('kt_contact_add_form');

			_initWizard();
			_initValidation();
			demo2();
		
		}
	};
}();

jQuery(document).ready(function () {
	KTContactsAdd.init();
});