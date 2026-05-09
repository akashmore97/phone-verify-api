import { useEffect, useState } from "react";

const API = "http://localhost:3000/api";

function App() {
  const [panel, setPanel] = useState("register");
  const [step, setStep] = useState(1);

  const [alert, setAlert] = useState({
    message: "",
    type: "",
  });

  const [token, setToken] = useState("");

  const [registerData, setRegisterData] = useState({
    name: "",
    phoneNumber: "",
    password: "",
  });

  const [loginData, setLoginData] = useState({
    phoneNumber: "",
    password: "",
  });

  const [otp, setOtp] = useState("");
  const [seconds, setSeconds] = useState(120);

  const showAlert = (message, type) => {
    setAlert({ message, type });

    setTimeout(() => {
      setAlert({ message: "", type: "" });
    }, 4000);
  };

  useEffect(() => {
    let timer;

    if (panel === "verify" && seconds > 0) {
      timer = setInterval(() => {
        setSeconds((prev) => prev - 1);
      }, 1000);
    }

    return () => clearInterval(timer);
  }, [panel, seconds]);

  const registerUser = async () => {
    try {
      const response = await fetch(`${API}/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(registerData),
      });

      const data = await response.json();

      if (!response.ok) {
        return showAlert(data.error, "danger");
      }

      setToken(data.token);

      showAlert("Account created successfully!", "success");

      setStep(2);
      setPanel("send");
    } catch {
      showAlert("Server connection failed.", "danger");
    }
  };

  const loginUser = async () => {
    try {
      const response = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(loginData),
      });

      const data = await response.json();

      if (!response.ok) {
        return showAlert(data.error, "danger");
      }

      setToken(data.token);

      if (data.user.isVerified) {
        setStep(3);
        return setPanel("success");
      }

      showAlert("Login successful!", "success");

      setStep(2);
      setPanel("send");
    } catch {
      showAlert("Server connection failed.", "danger");
    }
  };

  const sendOTP = async () => {
    try {
      const response = await fetch(`${API}/otp/send`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        return showAlert(data.error, "danger");
      }

      showAlert("OTP sent successfully!", "success");

      setSeconds(120);
      setStep(3);
      setPanel("verify");
    } catch {
      showAlert("Server connection failed.", "danger");
    }
  };

  const verifyOTP = async () => {
    try {
      const response = await fetch(`${API}/otp/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ code: otp }),
      });

      const data = await response.json();

      if (!response.ok) {
        return showAlert(data.error, "danger");
      }

      showAlert("Phone verified successfully!", "success");

      setPanel("success");
    } catch {
      showAlert("Server connection failed.", "danger");
    }
  };

  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;

  return (
    <div className="bg-dark min-vh-100 d-flex align-items-center justify-content-center">
      <div
        className="card bg-black text-light border-secondary p-4 shadow"
        style={{ width: "420px", borderRadius: "20px" }}
      >
        <h3 className="fw-bold">Phone Verification</h3>

        <p className="text-secondary small mb-4">
          Secure your account with SMS verification
        </p>

        <div className="d-flex gap-2 mb-4">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`flex-fill rounded`}
              style={{
                height: "5px",
                background:
                  s < step ? "#22c55e" : s === step ? "#4f46e5" : "#2a2a2a",
              }}
            />
          ))}
        </div>

        {alert.message && (
          <div className={`alert alert-${alert.type}`}>{alert.message}</div>
        )}

        {panel === "register" && (
          <>
            <h5>Create Account</h5>

            <input
              className="form-control bg-dark text-light border-secondary mb-3"
              placeholder="Full Name"
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  name: e.target.value,
                })
              }
            />

            <input
              className="form-control bg-dark text-light border-secondary mb-3"
              placeholder="Phone Number"
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  phoneNumber: e.target.value,
                })
              }
            />

            <input
              type="password"
              className="form-control bg-dark text-light border-secondary mb-3"
              placeholder="Password"
              onChange={(e) =>
                setRegisterData({
                  ...registerData,
                  password: e.target.value,
                })
              }
            />

            <button className="btn btn-primary w-100" onClick={registerUser}>
              Create Account
            </button>

            <div className="text-center mt-3">
              <button
                className="btn btn-link text-decoration-none"
                onClick={() => setPanel("login")}
              >
                Already have an account?
              </button>
            </div>
          </>
        )}

        {panel === "login" && (
          <>
            <h5>Welcome Back</h5>

            <input
              className="form-control bg-dark text-light border-secondary mb-3"
              placeholder="Phone Number"
              onChange={(e) =>
                setLoginData({
                  ...loginData,
                  phoneNumber: e.target.value,
                })
              }
            />

            <input
              type="password"
              className="form-control bg-dark text-light border-secondary mb-3"
              placeholder="Password"
              onChange={(e) =>
                setLoginData({
                  ...loginData,
                  password: e.target.value,
                })
              }
            />

            <button className="btn btn-primary w-100" onClick={loginUser}>
              Login
            </button>

            <div className="text-center mt-3">
              <button
                className="btn btn-link text-decoration-none"
                onClick={() => setPanel("register")}
              >
                Create new account
              </button>
            </div>
          </>
        )}

        {panel === "send" && (
          <>
            <h5>Verify Your Number</h5>

            <p className="text-secondary small">
              Click below to send verification OTP
            </p>

            <button className="btn btn-primary w-100" onClick={sendOTP}>
              Send Verification Code
            </button>
          </>
        )}

        {panel === "verify" && (
          <>
            <h5>Enter Verification Code</h5>

            <input
              className="form-control bg-dark text-light border-secondary text-center fs-4 mb-3"
              placeholder="000000"
              maxLength={6}
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
            />

            <div className="text-center text-secondary mb-3">
              {seconds > 0 ? (
                <>
                  Code expires in{" "}
                  <span className="text-danger fw-bold">
                    {minutes}:
                    {remainingSeconds < 10
                      ? `0${remainingSeconds}`
                      : remainingSeconds}
                  </span>
                </>
              ) : (
                <span className="text-danger">OTP expired. Please resend.</span>
              )}
            </div>

            <button className="btn btn-success w-100" onClick={verifyOTP}>
              Verify OTP
            </button>

            <button
              className="btn btn-link w-100 mt-2 text-decoration-none"
              onClick={sendOTP}
            >
              Resend OTP
            </button>
          </>
        )}

        {panel === "success" && (
          <div className="text-center py-4">
            <div
              className="mx-auto mb-3 d-flex align-items-center justify-content-center border border-success rounded-circle"
              style={{
                width: "70px",
                height: "70px",
                fontSize: "30px",
              }}
            >
              ✓
            </div>

            <h3 className="text-success">Verified!</h3>

            <p className="text-secondary">
              Your phone number has been verified successfully.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
