// Async boundary: lets Module Federation negotiate shared modules (react, antd...)
// before any of them is evaluated. Without it: "Shared module is not available for eager consumption".
import('./bootstrap');
