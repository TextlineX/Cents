import { createApp } from "vue";
import { QueryClient, VueQueryPlugin } from "@tanstack/vue-query";
import App from "./App.vue";
import { i18n } from "./i18n";
import "./styles.css";

const queryClient = new QueryClient();

createApp(App).use(i18n).use(VueQueryPlugin, { queryClient }).mount("#app");
