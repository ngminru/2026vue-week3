<!-- TODO: 寫規則邏輯 js 的區塊 -->
<script setup>
// * 載入套件
import axios from "axios";
import { onMounted, ref } from "vue";
import Swal from "sweetalert2"; // 載入 sweetalert2 彈跳

// 設定環境變數api
const API_BASE = import.meta.env.VITE_API_BASE; // 基本網域
const API_PATH = import.meta.env.VITE_API_PATH; // 自申請 api
console.log("測試環境變數:", import.meta.env);

const isAuth = ref(false); // 表示尚未登入
const formData = ref({
  // * 表單資料參數
  // HACK: 填入 我目前 真實帳號密碼
  username: "", 
  password: "", 
});

// week1 建立的資料
// 宣告 產品陣列變數資料格式空陣列
const products = ref([]);
// 建立 null 空參數
const tempProduct = ref(null);

// ! [api 統一管理]
// * [api][post]送出登入帳號 handleSubmit
const handleSubmit = async () => {
  try {
    // 成功時呈現
    const response = await axios.post(
      // 參數一(API), 參數二(表單資料)
      `${API_BASE}/admin/signin`,
      formData.value,
    );

    const { token, expired } = response.data;

    // 設定 Cookie
    document.cookie = `myToken=${token}; path=/; expires=${new Date(expired).toUTCString()};`;

    // 修改實體建立時所指派的預設配置
    axios.defaults.headers.common.Authorization = token;

    // 表示登入成功
    isAuth.value = true;
    console.log(`您已登入成功`);
    showAlert("success", "登入成功", "歡迎回來！", {
      timer: 2000, // 2秒後自動關閉
      timerProgressBar: true, // 視窗底部顯示倒數進度條
      showConfirmButton: false, // 隱藏確認按鈕
    });
    getProducts(); // 呼叫後台產品列表
  } catch (error) {
    // 失敗時呈現
    // 取得錯誤訊息
    const errorMsg = error.response?.data?.message ? "請檢查帳號密碼" : "請檢查網路狀態"; // 沒網路時提示詞
    console.log("登入失敗:", errorMsg);
    showAlert("error", "登入失敗", errorMsg, {
      timer: 2500, // 2.5秒後自動關閉
      timerProgressBar: true, // 視窗底部顯示倒數進度條
      showConfirmButton: false, // 隱藏確認按鈕
    }); // 彈跳視窗 登入失敗
  }
};

// * [api][get]取得後台產品資料 getProducts
const getProducts = async () => {
  try {
    // 成功時呈現
    const response = await axios.get(`${API_BASE}/api/${API_PATH}/admin/products`);
    console.log("API 回傳的產品資料：", response.data); // 檢查api回傳
    products.value = response.data.products;
  } catch (error) {
    // 失敗時呈現
    console.log("取得產品失敗：", error.response?.data?.message);
  }
};

// *  [api][post]確認登入狀態 checkLogin
const checkLogin = async () => {
  try {
    // 成功時呈現
    // [流程] 1. 取得 Cookie Token
    const token = document.cookie // 定義 token 變數
      .split("; ")
      .find((row) => row.startsWith("myToken=")) // 找到自設定token
      ?.split("=")[1];

    // 若登入token取得失敗回到登入畫面
    if (!token) return; // return 停止函式

    // 修改實體建立時所指派的預設配置
    axios.defaults.headers.common.Authorization = token;

    await axios.post(`${API_BASE}/api/user/check`); // 確認api
    await getProducts(); // 取得產品資料
    isAuth.value = true; // 登入成功才取得
  } catch (error) {
    // 失敗時呈現
    // 自動檢查失敗(例 token 過期) → 安靜留在登入畫面
    const errorMsg = error.response?.data?.message;
    console.log("尚未登入或登入已過期", errorMsg);
    isAuth.value = false; // 確保停留在登入畫面
  }
};

// ! [共用工具函式 統一管理]
// * [sweetAlert2 套件]
function showAlert(icon, title, text = "", options = {}) {
  return Swal.fire({
    // 加上 return,外面才能接 .then()
    icon,
    title,
    text,
    confirmButtonColor: "#000000", // 預設確認按鈕
    cancelButtonColor: "#888888", // 預設取消按鈕
    ...options, // 若無第四個參數，就是{}空物件，不影響原本用法
  });
}

// ! [執行 vue 生命週期 渲染api]
onMounted(() => checkLogin()); // 取得token
</script>

<!-- TODO: 畫面呈現 html 的區塊 -->
<template>
  <!-- 用 v-if 如果尚未登入 -->
  <div
    v-if="!isAuth"
    class="container login"
  >
    <div class="row justify-content-center">
      <h1 class="h3 mb-3 font-weight-normal">請先登入</h1>
      <div class="col-8">
        <!-- * @submit.prevent 送出表單 -->
        <form
          id="form"
          class="form-signin"
          @submit.prevent="handleSubmit"
        >
          <div class="form-floating mb-3">
            <input
              type="email"
              class="form-control"
              id="username"
              placeholder="name@example.com"
              v-model="formData.username"
              required
              autofocus
            />
            <label for="username">Email address</label>
          </div>
          <div class="form-floating">
            <input
              type="password"
              class="form-control"
              id="password"
              placeholder="Password"
              v-model="formData.password"
              required
            />
            <label for="password">Password</label>
          </div>
          <button
            class="btn btn-lg btn-primary w-100 mt-3"
            type="submit"
          >
            登入
          </button>
        </form>
      </div>
    </div>
    <p class="mt-5 mb-3 text-muted">&copy; 2026~∞ - 六角學院</p>
  </div>
  <template v-else>
    <!-- ! week1 html 產品列表 -->
    <div class="container">
      <div class="row py-4">
        <div class="col-md-6">
          <h2 class="text-center">產品列表</h2>
          <div class="table-responsive">
            <table class="table align-middle">
              <thead>
                <tr>
                  <th width="150">產品名稱</th>
                  <th
                    width="120"
                    class="text-center"
                  >
                    原價
                  </th>
                  <th
                    width="120"
                    class="text-center"
                  >
                    售價
                  </th>
                  <th
                    width="150"
                    class="text-center"
                  >
                    是否上架
                  </th>
                  <th
                    width="120"
                    class="text-center"
                  >
                    查看細節
                  </th>
                </tr>
              </thead>
              <tbody>
                <!-- * 渲染產品列表 -->
                <tr
                  v-for="product in products"
                  :key="product.id"
                >
                  <th
                    scope="row"
                    class="text-nowrap"
                  >
                    {{ product.title }}
                  </th>
                  <td class="text-center">{{ product.origin_price }}</td>
                  <td class="text-center">{{ product.price }}</td>
                  <!-- @click 點擊切換 是否上架 btn -->
                  <td class="text-center">
                    <button
                      type="button"
                      class="btn btn-sm text-nowrap rounded-pill"
                      style="width: 72px"
                      :class="product.is_enabled ? 'btn-status-on' : 'btn-status-off'"
                      @click="product.is_enabled = product.is_enabled ? 0 : 1"
                    >
                      {{ product.is_enabled ? "已上架" : "未上架" }}
                    </button>
                  </td>

                  <td class="text-center">
                    <!-- 查看細節按鈕 btn-->
                    <button
                      type="button"
                      class="btn btn-sm btn-detail rounded-pill text-nowrap"
                      style="width: 82px"
                      @click="tempProduct = product"
                    >
                      查看細節
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div class="col-md-6">
          <h2 class="text-center">產品細節</h2>
          <!-- * template v-if 渲染產品 -->
          <template v-if="tempProduct">
            <div class="card card-custom-gray">
              <img
                :src="tempProduct.imageUrl"
                class="card-img-top primary-image mt-2"
                alt="主圖"
              />
              <div class="card-body">
                <h5 class="card-title d-flex align-items-center">
                  {{ tempProduct.title }}
                  <span class="badge rounded-pill badge-category-purple text-center ms-2">
                    {{ tempProduct.category }}
                  </span>
                </h5>
                <p class="card-text">商品描述：{{ tempProduct.description }}</p>
                <p class="card-text">{{ tempProduct.content }}</p>
                <p class="card-text">
                  售價：
                  <span class="text-secondary text-decoration-line-through">
                    {{ tempProduct.origin_price }}
                  </span>
                  <span class="text-danger ms-2"> {{ tempProduct.price }} </span>
                  元 / 個
                </p>
              </div>
              <!-- 副圖區域 -->
              <div class="d-flex flex-wrap gap-2 px-3 pb-3">
                <template
                  v-for="url in tempProduct.imagesUrl"
                  :key="url"
                >
                  <img
                    :src="url"
                    class="images rounded"
                    alt="副圖"
                  />
                </template>
              </div>
            </div>
          </template>
          <template v-else>
            <p class="text-center text-secondary">請選擇一個產品查看更多細節</p>
          </template>
        </div>
      </div>
    </div>
    <!-- ! week1 edn -->
  </template>
</template>
