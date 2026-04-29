export default {
  pages: [
    'pages/index/index',
    'pages/cart/index',
    'pages/orders/index',
    'pages/products/index',
    'pages/products/detail/index',
    'pages/checkout/index',
    'pages/orders/detail/index',
    'pages/login/index',
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#FFF8F0',
    navigationBarTitleText: '麦麦小馆',
    navigationBarTextStyle: 'black',
  },
  tabBar: {
    color: '#8c7a6b',
    selectedColor: '#b8460e',
    backgroundColor: '#FFFFFF',
    borderStyle: 'white',
    list: [
      { pagePath: 'pages/index/index', text: '点餐' },
      { pagePath: 'pages/cart/index', text: '购物车' },
      { pagePath: 'pages/orders/index', text: '订单' },
    ],
  },
};
