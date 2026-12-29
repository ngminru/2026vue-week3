import { createApp } from "vue";
import 'bootstrap/dist/css/bootstrap.min.css';   // 引入 bootstrap
import "./assets/style.css"; // 移動 style.css 位置到 assets
import App from "./App.vue";

createApp(App).mount("#app");
