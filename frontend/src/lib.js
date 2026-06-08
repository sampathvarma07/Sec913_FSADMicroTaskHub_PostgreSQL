export const apibaseurl = "http://localhost:8888";
export const imgurl = import.meta.env.BASE_URL;

function isAuthError(data) {
    const message = String(data?.message || data || "").toLowerCase();
    return data?.code === 401 ||
        message.includes("jwt expired") ||
        message.includes("token expired") ||
        message.includes("invalid token");
}

function handleAuthError() {
    localStorage.clear();
    alert("Your session has expired. Please sign in again.");
    window.location.replace("/");
}

export function callApi(reqMethod, apiUrl, jsonData, formData, responseHandler, jwtToken = "")
{
    const headers = {};
    if (jsonData) headers["Content-Type"] = "application/json";
    if (jwtToken) headers["Token"] = jwtToken;

    const options = {
        method: reqMethod, 
        headers: headers, 
        body: jsonData ? JSON.stringify(jsonData) : formData ? formData : undefined
    };

    fetch(apiUrl, options)
        .then((res) => res.json())
        .then((data) => {
            if (jwtToken && isAuthError(data)) {
                handleAuthError();
                return;
            }
            responseHandler(data);
        })
        .catch((err) => alert(err));
}
