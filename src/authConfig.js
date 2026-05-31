export const msalConfig = {
    auth: {
        clientId: "00000000-0000-0000-0000-000000000000", // Placeholder for actual Client ID
        authority: "https://login.microsoftonline.com/common", // or your tenant ID
        redirectUri: "/", 
    },
    cache: {
        cacheLocation: "sessionStorage", // This configures where your cache will be stored
        storeAuthStateInCookie: false, // Set this to "true" if you are having issues on IE11 or Edge
    }
};

// Add scopes here for ID token to be used at Microsoft identity platform endpoints.
export const loginRequest = {
    scopes: ["User.Read"]
};
