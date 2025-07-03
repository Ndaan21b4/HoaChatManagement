$(document).ready(function () {
    $('#kt_login_signin_form').submit(function (e) {
        e.preventDefault();
        //var loginData = $('#kt_login_signin_form').serialize()
        //var jsonObject = Object.fromEntries(new URLSearchParams(loginData));
        var loginData = {
            username: $('#username').val(),
            password: $('#password').val()
        };

        $.ajax({
            url: '/Authentication/LogIn',
            type: 'POST',
            data: loginData,
            success: function (response) {
                if (response.code === 200) {
                    $(".form-container").attr("hidden", true);
                    $(".bg-form").attr("hidden", false);
                    localStorage.setItem("ready", "false");
                    setTimeout(() => {
                        window.location.href = "/Home/Index";
                    }, 1000);
                } else {
                    swal.fire({
                        title: "Đăng nhập thất bại",
                        text: response.message,
                        icon: "error",
                        button: "Thử lại"
                    });
                }
            },
            error: function () {
                $('#errorMessage').text('Có lỗi xảy ra. Vui lòng thử lại!');
            }
        });
    });

    $('#logoutButton').click(function () {
        localStorage.removeItem("isNotify");
        localStorage.removeItem("bomNotifies");
        localStorage.removeItem("bomTotal");
        localStorage.removeItem("countNoLSX");
        localStorage.removeItem("listNoLSX");
        localStorage.removeItem("countChangeLSX");
        localStorage.removeItem("listChangeLSX");
        localStorage.removeItem("isLSXNoti");
        localStorage.removeItem("cutTotal");
        localStorage.removeItem("cutNotifies");
        localStorage.removeItem("isCutNotify");
        //localStorage.removeItem("");


        // Gửi yêu cầu đăng xuất
        $.ajax({
            url: '/Authentication/Logout', // Đường dẫn đến API Logout
            type: 'POST',
            success: function (response) {
                if (response.code === 200) {
                    // Thông báo đăng xuất thành công
                    Swal.fire({
                        title: "Đăng xuất thành công",
                        text: "Bạn sẽ được chuyển hướng về trang đăng nhập.",
                        icon: "success",
                        confirmButtonText: "OK"
                    }).then(() => {
                        // Chuyển hướng về trang đăng nhập
                        window.location.href = "/Authentication/Login";
                    });
                } else {
                    // Thông báo lỗi
                    Swal.fire({
                        title: "Lỗi",
                        text: response.message,
                        icon: "error",
                        confirmButtonText: "Thử lại"
                    });
                }
            },
            error: function () {
                // Lỗi trong quá trình gọi API
                Swal.fire({
                    title: "Lỗi",
                    text: "Không thể đăng xuất. Vui lòng thử lại.",
                    icon: "error",
                    confirmButtonText: "Thử lại"
                });
            }
        });
    });

});