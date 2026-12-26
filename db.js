const { Sequelize, DataTypes } = require("sequelize");

// 判断是否为本地开发环境（没有 MYSQL_ADDRESS 时使用 SQLite 内存数据库）
const { MYSQL_USERNAME, MYSQL_PASSWORD, MYSQL_ADDRESS = "" } = process.env;
const isLocal = !MYSQL_ADDRESS;
const shouldAlterTables = isLocal || process.env.DB_SYNC_ALTER === "true";

let sequelize;
if (isLocal) {
  console.log("⚡ 本地开发模式：使用 SQLite 内存数据库");
  sequelize = new Sequelize({
    dialect: "sqlite",
    storage: ":memory:",
    logging: false,
  });
} else {
  const [host, port] = MYSQL_ADDRESS.split(":");
  sequelize = new Sequelize("nodejs_demo", MYSQL_USERNAME, MYSQL_PASSWORD, {
    host,
    port,
    dialect: "mysql",
  });
}

// 定义数据模型
const Counter = sequelize.define("Counter", {
  count: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
  },
});

// 用户数据模型
const User = sequelize.define("User", {
  openid: {
    type: DataTypes.STRING(128),
    allowNull: false,
    unique: true,
    comment: "微信用户openid",
  },
  nickName: {
    type: DataTypes.STRING(80),
    allowNull: false,
    comment: "用户昵称",
  },
  avatarUrl: {
    type: DataTypes.STRING(500),
    allowNull: true,
    defaultValue: "",
    comment: "用户头像",
  },
  phoneNumber: {
    type: DataTypes.STRING(30),
    allowNull: true,
    defaultValue: "",
    comment: "手机号",
  },
  gender: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 0,
    comment: "性别",
  },
  adminRemarkName: {
    type: DataTypes.STRING(80),
    allowNull: false,
    defaultValue: "",
    comment: "旧版客户备注名，迁移至 remarkName 后仅用于兼容历史数据",
  },
  remarkName: {
    type: DataTypes.STRING(80),
    allowNull: false,
    defaultValue: "",
    comment: "后台管理用户备注名，按 openid 全局唯一",
  },
  latestUsersVisible: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: "是否允许在后台最新登录用户列表中展示",
  },
  latestUsersVisibleAt: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: "触发后台最新登录用户展示的时间",
  },
});

const UserAvatar = sequelize.define("UserAvatar", {
  openid: {
    type: DataTypes.STRING(128),
    allowNull: false,
    unique: true,
    comment: "微信用户openid",
  },
  mimeType: {
    type: DataTypes.STRING(40),
    allowNull: false,
    defaultValue: "image/png",
    comment: "头像图片类型",
  },
  imageData: {
    type: DataTypes.TEXT("long"),
    allowNull: false,
    comment: "头像图片base64内容",
  },
});

// 商品数据模型
const Product = sequelize.define("Product", {
  spuId: {
    type: DataTypes.STRING(64),
    allowNull: false,
    unique: true,
    comment: "商品SPU编号",
  },
  title: {
    type: DataTypes.STRING(200),
    allowNull: false,
    comment: "商品名称",
  },
  brief: {
    type: DataTypes.STRING(500),
    allowNull: true,
    comment: "商品简介",
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: "商品价格",
  },
  employeePrice: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: "员工价（分），0 表示未配置",
  },
  employeeMonthlyUsageLimit: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: "员工价每用户每商品自然月最大下单次数，0 表示不限",
  },
  couponTemplateTypes: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: null,
    comment: "可作为指定适用商品的优惠券模板标识；null 表示沿用全部折扣券默认配置",
  },
  couponConfigVersion: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: "商品适用券配置版本；0/1 为新增折扣档位前的历史配置，2 起为显式配置",
  },
  badge: {
    type: DataTypes.STRING(50),
    allowNull: true,
    defaultValue: "",
    comment: "商品标签（如人气爆款）",
  },
  status: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    comment: "状态：1上架 0下架",
  },
  sort: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: "排序权重，越大越靠前",
  },
  // ---- 详情页所需字段 ----
  originalPrice: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true,
    comment: "划线价/原价",
  },
  useThumb: {
    type: DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: false,
    comment: "是否使用独立缩略图",
  },
  bannerLength: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 0,
    comment: "商品轮播图数量",
  },
  detailPicLength: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 0,
    comment: "商品详情图片数量",
  },
  usePicture: {
    type: DataTypes.BOOLEAN,
    allowNull: true,
    defaultValue: false,
    comment: "是否使用独立SKU图片",
  },
  pictureSpuId: {
    type: DataTypes.STRING(64),
    allowNull: true,
    comment: "复用图片资源的SPU编号，不填则使用自身spuId",
  },
  minSalePrice: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: "最低销售价（单位：分）",
  },
  maxSalePrice: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: "最高销售价（单位：分）",
  },
  maxLinePrice: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: "最高划线价（单位：分）",
  },
  soldNum: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 0,
    comment: "已售数量",
  },
  spuStockQuantity: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 0,
    comment: "SPU总库存",
  },
  isPutOnSale: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 1,
    comment: "是否上架 1上架 0下架",
  },
  specList: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],
    comment: "商品规格列表JSON",
  },
  skuList: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: [],
    comment: "SKU列表JSON",
  },
});

// 地址数据模型
const Address = sequelize.define("Address", {
  openid: {
    type: DataTypes.STRING(128),
    allowNull: true,
    comment: "用户openid",
  },
  name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: "收货人姓名",
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: "手机号",
  },
  provinceName: {
    type: DataTypes.STRING(50),
    defaultValue: "",
  },
  cityName: {
    type: DataTypes.STRING(50),
    defaultValue: "",
  },
  districtName: {
    type: DataTypes.STRING(50),
    defaultValue: "",
  },
  detailAddress: {
    type: DataTypes.STRING(200),
    defaultValue: "",
  },
  isDefault: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    comment: "是否默认地址",
  },
  addressTag: {
    type: DataTypes.STRING(20),
    defaultValue: "",
    comment: "地址标签（如家、公司）",
  },
});

// 购物车数据模型
const CartItem = sequelize.define("CartItem", {
  openid: {
    type: DataTypes.STRING(128),
    allowNull: true,
    comment: "用户openid",
  },
  spuId: {
    type: DataTypes.STRING(64),
    allowNull: false,
  },
  skuId: {
    type: DataTypes.STRING(64),
    defaultValue: "",
  },
  title: {
    type: DataTypes.STRING(200),
    defaultValue: "",
    comment: "商品名称",
  },
  thumb: {
    type: DataTypes.STRING(500),
    defaultValue: "",
    comment: "缩略图",
  },
  price: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: "单价（分）",
  },
  originPrice: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: "划线价（分）",
  },
  quantity: {
    type: DataTypes.INTEGER,
    defaultValue: 1,
    comment: "加购数量",
  },
  specs: {
    type: DataTypes.STRING(200),
    defaultValue: "",
    comment: "规格描述，如 30条装+原味",
  },
  stockQuantity: {
    type: DataTypes.INTEGER,
    defaultValue: 999,
    comment: "库存数",
  },
  isSelected: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    comment: "是否选中",
  },
});

// 订单数据模型
const Order = sequelize.define("Order", {
  orderNo: {
    type: DataTypes.STRING(64),
    allowNull: false,
    unique: true,
    comment: "订单编号",
  },
  openid: {
    type: DataTypes.STRING(128),
    allowNull: true,
    comment: "用户openid",
  },
  salesOpenid: {
    type: DataTypes.STRING(128),
    allowNull: true,
    comment: "归属销售openid",
  },
  salesNameSnapshot: {
    type: DataTypes.STRING(80),
    allowNull: false,
    defaultValue: "",
    comment: "下单时销售名称快照",
  },
  inviteScene: {
    type: DataTypes.STRING(32),
    allowNull: true,
    comment: "下单时归属的推广二维码 scene",
  },
  orderStatus: {
    type: DataTypes.INTEGER,
    defaultValue: 5,
    comment: "订单状态 5待付款 10待发货 40已完成 80已取消",
  },
  orderStatusName: {
    type: DataTypes.STRING(20),
    defaultValue: "待付款",
  },
  returnPreviousOrderStatus: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: "进入退货中前的订单状态，用于取消退货时恢复",
  },
  returnPreviousOrderStatusName: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: "",
    comment: "进入退货中前的订单状态名称，用于取消退货时恢复",
  },
  totalAmount: {
    type: DataTypes.STRING(20),
    comment: "订单总金额（分）",
  },
  paymentAmount: {
    type: DataTypes.STRING(20),
    comment: "实付金额（分）",
  },
  freightFee: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: "0",
    comment: "快递费（分）",
  },
  freightSnapshot: {
    type: DataTypes.JSON,
    defaultValue: null,
    comment: "下单时快递费规则快照",
  },
  couponNo: {
    type: DataTypes.STRING(64),
    allowNull: true,
    comment: "使用的优惠券编号",
  },
  couponAmount: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: "0",
    comment: "优惠券抵扣金额（分）",
  },
  couponSnapshot: {
    type: DataTypes.JSON,
    defaultValue: null,
    comment: "下单时优惠券快照",
  },
  goodsList: {
    type: DataTypes.JSON,
    defaultValue: [],
    comment: "商品快照JSON",
  },
  userAddress: {
    type: DataTypes.JSON,
    defaultValue: null,
    comment: "收货地址快照JSON",
  },
  userName: {
    type: DataTypes.STRING(50),
    allowNull: true,
  },
  isOnlyPayment: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: "是否为仅付款订单",
  },
  remark: {
    type: DataTypes.STRING(200),
    defaultValue: "",
    comment: "订单备注",
  },
  prepayId: {
    type: DataTypes.STRING(128),
    allowNull: true,
    comment: "微信支付预支付交易会话标识",
  },
  transactionId: {
    type: DataTypes.STRING(128),
    allowNull: true,
    comment: "微信支付订单号",
  },
  waybillToken: {
    type: DataTypes.STRING(256),
    allowNull: true,
    comment: "微信物流查询插件 waybill_token",
  },
  logisticsNo: {
    type: DataTypes.STRING(128),
    allowNull: true,
    comment: "物流运单号",
  },
  logisticsCompanyCode: {
    type: DataTypes.STRING(64),
    allowNull: true,
    comment: "物流公司编码或运力id",
  },
  logisticsCompanyName: {
    type: DataTypes.STRING(80),
    allowNull: true,
    comment: "物流公司名称",
  },
  trajectoryVos: {
    type: DataTypes.JSON,
    defaultValue: [],
    comment: "订单物流轨迹",
  },
  sampleStatus: {
    type: DataTypes.STRING(32),
    allowNull: true,
    defaultValue: "",
    comment: "检测样本状态 returning/testing/completed",
  },
  paidAt: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: "支付成功时间",
  },
});

const AfterSale = sequelize.define("AfterSale", {
  rightsNo: {
    type: DataTypes.STRING(64),
    allowNull: false,
    unique: true,
    comment: "售后服务单号",
  },
  returnId: {
    type: DataTypes.STRING(128),
    allowNull: true,
    comment: "预留退货外部平台标识",
  },
  orderNo: {
    type: DataTypes.STRING(64),
    allowNull: false,
    comment: "订单编号",
  },
  openid: {
    type: DataTypes.STRING(128),
    allowNull: true,
    comment: "用户openid",
  },
  rightsType: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 20,
    comment: "售后类型 20仅退款 10退货退款",
  },
  rightsStatus: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 10,
    comment: "商家侧售后状态",
  },
  userRightsStatus: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 100,
    comment: "用户侧售后状态",
  },
  refundRequestAmount: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: "0",
    comment: "申请退款金额（分）",
  },
  refundAmount: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: "0",
    comment: "实际退款金额（分）",
  },
  rightsReasonDesc: {
    type: DataTypes.STRING(200),
    defaultValue: "",
    comment: "售后原因",
  },
  rightsReasonType: {
    type: DataTypes.STRING(64),
    defaultValue: "",
    comment: "售后原因类型",
  },
  refundMemo: {
    type: DataTypes.STRING(500),
    defaultValue: "",
    comment: "退款说明",
  },
  rightsImageUrls: {
    type: DataTypes.JSON,
    defaultValue: [],
    comment: "售后凭证图片",
  },
  rightsItems: {
    type: DataTypes.JSON,
    defaultValue: [],
    comment: "售后商品快照",
  },
  logistics: {
    type: DataTypes.JSON,
    defaultValue: {},
    comment: "用户退货物流与商家退货地址",
  },
  wechatReturnPayload: {
    type: DataTypes.JSON,
    defaultValue: null,
    comment: "预留退货外部平台请求体",
  },
});

const AdminWhitelist = sequelize.define("AdminWhitelist", {
  openid: {
    type: DataTypes.STRING(128),
    allowNull: false,
    unique: true,
    comment: "可管理优惠券的微信用户openid",
  },
  remark: {
    type: DataTypes.STRING(100),
    allowNull: true,
    defaultValue: "",
    comment: "备注",
  },
});

const SalesProfile = sequelize.define("SalesProfile", {
  openid: {
    type: DataTypes.STRING(128),
    allowNull: false,
    unique: true,
    comment: "销售微信用户openid",
  },
  salesName: {
    type: DataTypes.STRING(80),
    allowNull: false,
    defaultValue: "",
    comment: "销售名称",
  },
  userNickName: {
    type: DataTypes.STRING(80),
    allowNull: false,
    defaultValue: "",
    comment: "用户昵称快照",
  },
  remarkName: {
    type: DataTypes.STRING(80),
    allowNull: false,
    defaultValue: "",
    comment: "后台管理备注名",
  },
  remark: {
    type: DataTypes.STRING(100),
    allowNull: true,
    defaultValue: "",
    comment: "备注",
  },
  minCouponDiscountValue: {
    type: DataTypes.DECIMAL(4, 1),
    allowNull: true,
    defaultValue: null,
    comment: "渠道代理可发优惠券的最低折数（折扣券 value ≥ 此值），null 表示不限制",
  },
  allowedCouponTemplateTypes: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: null,
    comment: "渠道代理可生成的折扣券档位白名单（templateType 数组），null/空 表示不限",
  },
});

const UserSalesBinding = sequelize.define("UserSalesBinding", {
  userOpenid: {
    type: DataTypes.STRING(128),
    allowNull: false,
    unique: true,
    comment: "用户openid",
  },
  salesOpenid: {
    type: DataTypes.STRING(128),
    allowNull: false,
    comment: "绑定销售openid",
  },
  salesNameSnapshot: {
    type: DataTypes.STRING(80),
    allowNull: false,
    defaultValue: "",
    comment: "绑定时销售名称快照",
  },
  customerRemarkName: {
    type: DataTypes.STRING(80),
    allowNull: false,
    defaultValue: "",
    comment: "后台管理客户备注名",
  },
  sourcePage: {
    type: DataTypes.STRING(64),
    allowNull: false,
    defaultValue: "",
    comment: "绑定来源页面标识",
  },
  sourcePath: {
    type: DataTypes.STRING(255),
    allowNull: false,
    defaultValue: "",
    comment: "绑定来源页面路径",
  },
  sourceSpuId: {
    type: DataTypes.STRING(64),
    allowNull: false,
    defaultValue: "",
    comment: "来源商品spuId",
  },
  boundAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    comment: "最近绑定时间",
  },
});

const UserSalesBindingRecord = sequelize.define("UserSalesBindingRecord", {
  userOpenid: {
    type: DataTypes.STRING(128),
    allowNull: false,
    comment: "用户openid",
  },
  salesOpenid: {
    type: DataTypes.STRING(128),
    allowNull: false,
    comment: "绑定销售openid",
  },
  salesNameSnapshot: {
    type: DataTypes.STRING(80),
    allowNull: false,
    defaultValue: "",
    comment: "绑定时销售名称快照",
  },
  customerRemarkName: {
    type: DataTypes.STRING(80),
    allowNull: false,
    defaultValue: "",
    comment: "后台管理客户备注名快照",
  },
  previousSalesOpenid: {
    type: DataTypes.STRING(128),
    allowNull: true,
    comment: "上一次绑定销售openid",
  },
  previousSalesNameSnapshot: {
    type: DataTypes.STRING(80),
    allowNull: false,
    defaultValue: "",
    comment: "上一次绑定销售名称快照",
  },
  bindingStatus: {
    type: DataTypes.STRING(16),
    allowNull: false,
    defaultValue: "bound",
    comment: "绑定状态 bound/unbound",
  },
  sourcePage: {
    type: DataTypes.STRING(64),
    allowNull: false,
    defaultValue: "",
    comment: "绑定来源页面标识",
  },
  sourcePath: {
    type: DataTypes.STRING(255),
    allowNull: false,
    defaultValue: "",
    comment: "绑定来源页面路径",
  },
  sourceSpuId: {
    type: DataTypes.STRING(64),
    allowNull: false,
    defaultValue: "",
    comment: "来源商品spuId",
  },
  boundAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    comment: "绑定时间",
  },
});

// 管理端创建的推广二维码。scene 是小程序码携带的唯一归因标识，不关联渠道用户。
const InviteScene = sequelize.define("InviteScene", {
  scene: {
    type: DataTypes.STRING(32),
    allowNull: false,
    unique: true,
    comment: "小程序码唯一 scene 值",
  },
  remark: {
    type: DataTypes.STRING(200),
    allowNull: false,
    defaultValue: "",
    comment: "管理端备注",
  },
});

// 每位用户当前绑定的推广二维码 scene；与销售绑定独立保存，互不覆盖。
const UserInviteSceneBinding = sequelize.define("UserInviteSceneBinding", {
  userOpenid: {
    type: DataTypes.STRING(128),
    allowNull: false,
    unique: true,
    comment: "用户 openid",
  },
  scene: {
    type: DataTypes.STRING(32),
    allowNull: false,
    comment: "当前归属推广二维码 scene",
  },
  boundAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
    comment: "最近绑定时间",
  },
  bindingStatus: {
    type: DataTypes.STRING(16),
    allowNull: false,
    defaultValue: "bound",
    comment: "绑定状态 bound/unbound",
  },
  unboundAt: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: "解绑时间",
  },
});

const CouponTemplate = sequelize.define("CouponTemplate", {
  templateType: {
    type: DataTypes.STRING(64),
    allowNull: false,
    unique: true,
    comment: "优惠券模板唯一标识",
  },
  title: {
    type: DataTypes.STRING(80),
    allowNull: false,
    comment: "优惠券标题",
  },
  ruleType: {
    type: DataTypes.STRING(32),
    allowNull: false,
    defaultValue: "discount",
    comment: "规则类型 discount/amount/buy_x_get_y",
  },
  value: {
    type: DataTypes.DECIMAL(10, 1),
    allowNull: false,
    defaultValue: 0,
    comment: "折扣值/减免金额/赠送件数，折扣券如8.5表示8.5折",
  },
  thresholdAmount: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: "最低订单金额门槛（分）",
  },
  minQuantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: "最低商品件数门槛",
  },
  desc: {
    type: DataTypes.STRING(300),
    allowNull: true,
    defaultValue: "",
    comment: "规则说明",
  },
  status: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    comment: "状态：1启用 0停用",
  },
  sort: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: "排序权重，越大越靠前",
  },
  meta: {
    type: DataTypes.JSON,
    defaultValue: {},
    comment: "扩展规则配置",
  },
});

// 优惠券模板与商品的适用关系。包邮门槛按“购买件数大于该值”判断，0 表示购买 1 件即可包邮。
const CouponProductRelation = sequelize.define("CouponProductRelation", {
  couponTemplateType: {
    type: DataTypes.STRING(64),
    allowNull: false,
    comment: "优惠券模板标识",
  },
  spuId: {
    type: DataTypes.STRING(64),
    allowNull: false,
    comment: "商品SPU编号",
  },
  freeShippingMinQuantity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: "购买件数大于该值时包邮，0 表示购买1件即可包邮",
  },
}, {
  indexes: [{ unique: true, fields: ['couponTemplateType', 'spuId'] }],
});

const CouponRecord = sequelize.define("CouponRecord", {
  couponNo: {
    type: DataTypes.STRING(64),
    allowNull: false,
    unique: true,
    comment: "优惠券编号",
  },
  templateType: {
    type: DataTypes.STRING(32),
    allowNull: false,
    comment: "nine折券/seven折券/buy2get1",
  },
  title: {
    type: DataTypes.STRING(80),
    allowNull: false,
    comment: "优惠券标题",
  },
  status: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: "generated",
    comment: "generated待领取/claimed已领取/forwarded已转发/used已核销/expired已失效",
  },
  createdByOpenid: {
    type: DataTypes.STRING(128),
    allowNull: true,
    comment: "生成优惠券的管理员openid",
  },
  rootCouponNo: {
    type: DataTypes.STRING(64),
    allowNull: true,
    comment: "转发链路根优惠券编号",
  },
  parentCouponNo: {
    type: DataTypes.STRING(64),
    allowNull: true,
    comment: "转发来源优惠券编号",
  },
  forwardedByOpenid: {
    type: DataTypes.STRING(128),
    allowNull: true,
    comment: "本券转发人openid",
  },
  forwardedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: "本券转发时间",
  },
  claimedByOpenid: {
    type: DataTypes.STRING(128),
    allowNull: true,
    comment: "领取优惠券的用户openid",
  },
  usedByOpenid: {
    type: DataTypes.STRING(128),
    allowNull: true,
    comment: "核销优惠券的用户openid",
  },
  orderNo: {
    type: DataTypes.STRING(64),
    allowNull: true,
    comment: "核销订单编号",
  },
  discountAmount: {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: "0",
    comment: "核销抵扣金额（分）",
  },
  claimedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: "领取时间",
  },
  usedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: "核销时间",
  },
  meta: {
    type: DataTypes.JSON,
    defaultValue: {},
    comment: "优惠券规则快照",
  },
});

const CouponShareRecord = sequelize.define("CouponShareRecord", {
  shareId: {
    type: DataTypes.STRING(80),
    allowNull: false,
    unique: true,
    comment: "分享标识",
  },
  couponNo: {
    type: DataTypes.STRING(64),
    allowNull: false,
    comment: "本次分享的目标优惠券编号",
  },
  rootCouponNo: {
    type: DataTypes.STRING(64),
    allowNull: false,
    comment: "转发链路根优惠券编号",
  },
  parentCouponNo: {
    type: DataTypes.STRING(64),
    allowNull: true,
    comment: "转发来源优惠券编号",
  },
  sharerOpenid: {
    type: DataTypes.STRING(128),
    allowNull: false,
    comment: "转发人openid",
  },
  sharerRole: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: "转发人身份：admin/employee",
  },
  recipientOpenid: {
    type: DataTypes.STRING(128),
    allowNull: true,
    comment: "领取人openid",
  },
  claimedAt: {
    type: DataTypes.DATE,
    allowNull: true,
    comment: "领取时间",
  },
});

// 首页可替换视觉资产：logo、功能 icon 等
const HomeAsset = sequelize.define("HomeAsset", {
  assetKey: {
    type: DataTypes.STRING(64),
    allowNull: false,
    unique: true,
    comment: "资源唯一标识，如 logo/philosophyNatural",
  },
  label: {
    type: DataTypes.STRING(100),
    defaultValue: "",
    comment: "后台展示名称",
  },
  url: {
    type: DataTypes.STRING(1000),
    defaultValue: "",
    comment: "资源文件名/相对路径，后端会拼成 cloud://.../homeAsset/...；也兼容完整 https/cloud:// 地址",
  },
  content: {
    type: DataTypes.TEXT,
    defaultValue: "",
    comment: "资源文本内容，用于首页可配置文案等非图片资产",
  },
  mimeType: {
    type: DataTypes.STRING(80),
    defaultValue: "",
    comment: "旧字段：数据库图片 MIME 类型，已不推荐使用",
  },
  dataBase64: {
    type: DataTypes.TEXT("long"),
    allowNull: true,
    comment: "旧字段：图片 base64 内容，已不推荐使用",
  },
});

// 首页轮播 Banner：由数据库独立配置
const HomeBanner = sequelize.define("HomeBanner", {
  title: {
    type: DataTypes.STRING(120),
    defaultValue: "",
    comment: "Banner 标题，便于后台识别",
  },
  imageUrl: {
    type: DataTypes.STRING(1000),
    allowNull: false,
    comment: "Banner 图片文件名/相对路径，后端会拼成 cloud://.../homeBanner/...；也兼容完整 https/cloud:// 地址",
  },
  linkType: {
    type: DataTypes.STRING(32),
    defaultValue: "none",
    comment: "跳转类型：none/product/page/url",
  },
  linkValue: {
    type: DataTypes.STRING(500),
    defaultValue: "",
    comment: "跳转目标：spuId、小程序页面路径或外部链接",
  },
  sort: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: "排序权重，越大越靠前",
  },
  status: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    comment: "状态：1启用 0禁用",
  },
});

const AdminAccount = sequelize.define("AdminAccount", {
  username: {
    type: DataTypes.STRING(64),
    allowNull: false,
    unique: true,
    comment: "后台登录账号",
  },
  passwordHash: {
    type: DataTypes.STRING(128),
    allowNull: false,
    comment: "密码哈希",
  },
  passwordSalt: {
    type: DataTypes.STRING(64),
    allowNull: false,
    comment: "密码盐",
  },
  roleType: {
    type: DataTypes.STRING(32),
    allowNull: false,
    defaultValue: "sales",
    comment: "身份类型：admin/sales/other",
  },
  displayName: {
    type: DataTypes.STRING(80),
    allowNull: false,
    defaultValue: "",
    comment: "显示名称",
  },
  status: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    comment: "状态：1启用 0禁用",
  },
});

// 富媒体内容页：由服务端配置的图文/视频/PDF 内容
const ContentPage = sequelize.define("ContentPage", {
  pageKey: {
    type: DataTypes.STRING(64),
    allowNull: false,
    unique: true,
    comment: "页面唯一标识，如 science-article-01",
  },
  title: {
    type: DataTypes.STRING(200),
    defaultValue: "",
    comment: "页面标题",
  },
  openid: {
    type: DataTypes.STRING(64),
    allowNull: false,
    defaultValue: "",
    comment: "报告所属用户 openid，用于订阅消息推送",
  },
  orderNo: {
    type: DataTypes.STRING(64),
    allowNull: false,
    defaultValue: "",
    comment: "关联订单号",
  },
  pushData: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: null,
    comment: "订阅消息推送数据：{ reportName, checkNo, subjectName, tip, generateTime }",
  },
  status: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    comment: "状态：1启用 0禁用",
  },
});

const SubscribeRecord = sequelize.define("SubscribeRecord", {
  openid: {
    type: DataTypes.STRING(64),
    allowNull: false,
    comment: "订阅用户 openid",
  },
  templateId: {
    type: DataTypes.STRING(128),
    allowNull: false,
    defaultValue: "",
    comment: "订阅消息模板 ID",
  },
  orderNo: {
    type: DataTypes.STRING(64),
    allowNull: false,
    defaultValue: "",
    comment: "触发订阅时的订单号",
  },
  status: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    comment: "1=已订阅 0=已取消",
  },
});

const ContentBlock = sequelize.define("ContentBlock", {
  pageKey: {
    type: DataTypes.STRING(64),
    allowNull: false,
    comment: "所属页面标识，对应 ContentPage.pageKey",
  },
  blockType: {
    type: DataTypes.STRING(32),
    allowNull: false,
    comment: "内容块类型：text/image/video/pdf",
  },
  title: {
    type: DataTypes.STRING(200),
    defaultValue: "",
    comment: "内容块标题（也用作图片/视频/PDF 的说明标题）",
  },
  content: {
    type: DataTypes.TEXT,
    defaultValue: "",
    comment: "文本内容（text 块正文，或 image/video/pdf 块的说明文字）",
  },
  mediaUrl: {
    type: DataTypes.STRING(1000),
    defaultValue: "",
    comment: "媒体地址：图片/视频/PDF 的文件名、cloud:// 或完整 https 地址",
  },
  sort: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: "排序权重，越小越靠前",
  },
  status: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
    comment: "状态：1启用 0禁用",
  },
});

const syncModels = [
  Counter,
  User,
  UserAvatar,
  Product,
  Address,
  CartItem,
  Order,
  AfterSale,
  AdminWhitelist,
  SalesProfile,
  UserSalesBinding,
  UserSalesBindingRecord,
  InviteScene,
  UserInviteSceneBinding,
  CouponTemplate,
  CouponProductRelation,
  CouponRecord,
  CouponShareRecord,
  HomeAsset,
  HomeBanner,
  AdminAccount,
  ContentPage,
  ContentBlock,
  SubscribeRecord,
];

async function ensureColumn(tableName, columnName, definition) {
  const queryInterface = sequelize.getQueryInterface();
  const table = await queryInterface.describeTable(tableName);
  if (table[columnName]) return;
  await queryInterface.addColumn(tableName, columnName, definition);
}

async function ensureOnlineSchema() {
  await ensureColumn("Products", "couponTemplateTypes", {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: null,
    comment: "可作为指定适用商品的优惠券模板标识；null 表示沿用全部折扣券默认配置",
  });
  await ensureColumn("Products", "couponConfigVersion", {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: "商品适用券配置版本；0/1 为新增折扣档位前的历史配置，2 起为显式配置",
  });
  await ensureColumn("Products", "employeePrice", {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: "员工价（分），0 表示未配置",
  });
  await ensureColumn("Products", "employeeMonthlyUsageLimit", {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    comment: "员工价每用户每商品自然月最大下单次数，0 表示不限",
  });
  await ensureColumn("SalesProfiles", "remarkName", {
    type: DataTypes.STRING(80),
    allowNull: false,
    defaultValue: "",
    comment: "后台管理备注名",
  });
  await ensureColumn("SalesProfiles", "minCouponDiscountValue", {
    type: DataTypes.DECIMAL(4, 1),
    allowNull: true,
    defaultValue: null,
    comment: "渠道代理可发优惠券的最低折数（折扣券 value ≥ 此值），null 表示不限制",
  });
  await ensureColumn("SalesProfiles", "allowedCouponTemplateTypes", {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: null,
    comment: "渠道代理可生成的折扣券档位白名单（templateType 数组），null/空 表示不限",
  });
  await ensureColumn("UserSalesBindingRecords", "bindingStatus", {
    type: DataTypes.STRING(16),
    allowNull: false,
    defaultValue: "bound",
    comment: "绑定状态 bound/unbound",
  });
  await ensureColumn("UserSalesBindings", "customerRemarkName", {
    type: DataTypes.STRING(80),
    allowNull: false,
    defaultValue: "",
    comment: "后台管理客户备注名",
  });
  await ensureColumn("UserSalesBindingRecords", "customerRemarkName", {
    type: DataTypes.STRING(80),
    allowNull: false,
    defaultValue: "",
    comment: "后台管理客户备注名快照",
  });
  await ensureColumn("Users", "adminRemarkName", {
    type: DataTypes.STRING(80),
    allowNull: false,
    defaultValue: "",
    comment: "后台管理客户备注名",
  });
  await ensureColumn("Users", "remarkName", {
    type: DataTypes.STRING(80),
    allowNull: false,
    defaultValue: "",
    comment: "后台管理用户备注名，按 openid 全局唯一",
  });
  await ensureColumn("Users", "latestUsersVisible", {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: "是否允许在后台最新登录用户列表中展示",
  });
  await ensureColumn("Users", "latestUsersVisibleAt", {
    type: DataTypes.DATE,
    allowNull: true,
    comment: "触发后台最新登录用户展示的时间",
  });
  await ensureColumn("HomeAssets", "content", {
    type: DataTypes.TEXT,
    defaultValue: "",
    comment: "资源文本内容，用于首页可配置文案等非图片资产",
  });
  await ensureColumn("Orders", "waybillToken", {
    type: DataTypes.STRING(256),
    allowNull: true,
    comment: "微信物流查询插件 waybill_token",
  });
  await ensureColumn("Orders", "returnPreviousOrderStatus", {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: "进入退货中前的订单状态，用于取消退货时恢复",
  });
  await ensureColumn("Orders", "returnPreviousOrderStatusName", {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: "",
    comment: "进入退货中前的订单状态名称，用于取消退货时恢复",
  });
  await ensureColumn("Orders", "logisticsNo", {
    type: DataTypes.STRING(128),
    allowNull: true,
    comment: "物流运单号",
  });
  await ensureColumn("Orders", "logisticsCompanyCode", {
    type: DataTypes.STRING(64),
    allowNull: true,
    comment: "物流公司编码或运力id",
  });
  await ensureColumn("Orders", "logisticsCompanyName", {
    type: DataTypes.STRING(80),
    allowNull: true,
    comment: "物流公司名称",
  });
  await ensureColumn("Orders", "trajectoryVos", {
    type: DataTypes.JSON,
    defaultValue: [],
    comment: "订单物流轨迹",
  });
  await ensureColumn("Orders", "sampleStatus", {
    type: DataTypes.STRING(32),
    allowNull: true,
    defaultValue: "",
    comment: "检测样本状态 returning/testing/completed",
  });
  await ensureColumn("Orders", "couponNo", {
    type: DataTypes.STRING(64),
    allowNull: true,
    comment: "使用的优惠券编号",
  });
  await ensureColumn("Orders", "freightFee", {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: "0",
    comment: "快递费（分）",
  });
  await ensureColumn("Orders", "freightSnapshot", {
    type: DataTypes.JSON,
    defaultValue: null,
    comment: "下单时快递费规则快照",
  });
  await ensureColumn("Orders", "couponAmount", {
    type: DataTypes.STRING(20),
    allowNull: false,
    defaultValue: "0",
    comment: "优惠券抵扣金额（分）",
  });
  await ensureColumn("Orders", "couponSnapshot", {
    type: DataTypes.JSON,
    defaultValue: null,
    comment: "下单时优惠券快照",
  });
  await ensureColumn("Orders", "salesOpenid", {
    type: DataTypes.STRING(128),
    allowNull: true,
    comment: "归属销售openid",
  });
  await ensureColumn("Orders", "salesNameSnapshot", {
    type: DataTypes.STRING(80),
    allowNull: false,
    defaultValue: "",
    comment: "下单时销售名称快照",
  });
  await ensureColumn("Orders", "inviteScene", {
    type: DataTypes.STRING(32),
    allowNull: true,
    comment: "下单时归属的推广二维码 scene",
  });
  await ensureColumn("UserInviteSceneBindings", "bindingStatus", {
    type: DataTypes.STRING(16),
    allowNull: false,
    defaultValue: "bound",
    comment: "绑定状态 bound/unbound",
  });
  await ensureColumn("UserInviteSceneBindings", "unboundAt", {
    type: DataTypes.DATE,
    allowNull: true,
    comment: "解绑时间",
  });
  await ensureColumn("Orders", "isOnlyPayment", {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: "是否为仅付款订单",
  });
  await ensureColumn("CouponRecords", "rootCouponNo", {
    type: DataTypes.STRING(64),
    allowNull: true,
    comment: "转发链路根优惠券编号",
  });
  await ensureColumn("CouponRecords", "parentCouponNo", {
    type: DataTypes.STRING(64),
    allowNull: true,
    comment: "转发来源优惠券编号",
  });
  await ensureColumn("CouponRecords", "forwardedByOpenid", {
    type: DataTypes.STRING(128),
    allowNull: true,
    comment: "本券转发人openid",
  });
  await ensureColumn("CouponRecords", "forwardedAt", {
    type: DataTypes.DATE,
    allowNull: true,
    comment: "本券转发时间",
  });
  await ensureColumn("ContentPages", "openid", {
    type: DataTypes.STRING(64),
    allowNull: false,
    defaultValue: "",
    comment: "报告所属用户 openid，用于订阅消息推送",
  });
  await ensureColumn("ContentPages", "orderNo", {
    type: DataTypes.STRING(64),
    allowNull: false,
    defaultValue: "",
    comment: "关联订单号",
  });
  await ensureColumn("ContentPages", "pushData", {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: null,
    comment: "订阅消息推送数据：{ reportName, checkNo, subjectName, tip, generateTime }",
  });

  // 折扣券支持小数折扣（8.5折/7.5折等），把 CouponTemplates.value 从整数升级为支持一位小数。
  await ensureCouponTemplateDecimalValue();
}

// 幂等地把优惠券模板的 value 列改为 DECIMAL，以支持 8.5/7.5/6.5/5.5 折等小数折扣。
async function ensureCouponTemplateDecimalValue() {
  const queryInterface = sequelize.getQueryInterface();
  const table = await queryInterface.describeTable("CouponTemplates");
  if (!table.value) return;
  const currentType = String(table.value.type || "").toUpperCase();
  if (currentType.includes("DECIMAL") || currentType.includes("FLOAT") || currentType.includes("DOUBLE")) return;
  await queryInterface.changeColumn("CouponTemplates", "value", {
    type: DataTypes.DECIMAL(10, 1),
    allowNull: false,
    defaultValue: 0,
  });
}

// 将曾经分别存放在客户绑定、销售档案和客户管理中的备注收敛到用户本身。
// 已存在的统一备注优先级最高，避免覆盖管理员已更新过的数据。
async function migrateLegacyUserRemarkNames() {
  const [users, salesProfiles, bindings] = await Promise.all([
    User.findAll({ attributes: ['id', 'openid', 'remarkName', 'adminRemarkName'] }),
    SalesProfile.findAll({ attributes: ['openid', 'remarkName'] }),
    UserSalesBinding.findAll({ attributes: ['userOpenid', 'customerRemarkName'] }),
  ]);
  const salesRemarkMap = new Map(salesProfiles.map((item) => [String(item.openid || '').trim(), String(item.remarkName || '').trim()]));
  const bindingRemarkMap = new Map(bindings.map((item) => [String(item.userOpenid || '').trim(), String(item.customerRemarkName || '').trim()]));
  await Promise.all(users.map(async (user) => {
    const openid = String(user.openid || '').trim();
    const remarkName = String(user.remarkName || '').trim()
      || String(user.adminRemarkName || '').trim()
      || salesRemarkMap.get(openid)
      || bindingRemarkMap.get(openid)
      || '';
    if (remarkName && remarkName !== String(user.remarkName || '').trim()) {
      await user.update({ remarkName });
    }
  }));
}

// 保留旧字段仅作兼容；首次升级时把已保存的适用商品配置写入新的关联表。
async function migrateLegacyCouponProductRelations() {
  const products = await Product.findAll({ attributes: ['spuId', 'couponTemplateTypes'] });
  const rows = [];
  products.forEach((product) => {
    const templateTypes = Array.isArray(product.couponTemplateTypes) ? product.couponTemplateTypes : [];
    templateTypes.forEach((couponTemplateType) => {
      const normalizedType = String(couponTemplateType || '').trim();
      if (normalizedType) rows.push({
        couponTemplateType: normalizedType,
        spuId: String(product.spuId || '').trim(),
        freeShippingMinQuantity: 0,
      });
    });
  });
  if (rows.length) await CouponProductRelation.bulkCreate(rows, { ignoreDuplicates: true });
}

// 商品：肠道菌群移植（FMT）意向金（已下架，status=0 / isPutOnSale=0，用户不可见）。
// 图片只有封面（banner1.png）与详情（detail1.png）两张，未配置独立缩略图/SKU 图，
// 因此 useThumb/usePicture 均为 false，缩略图与 SKU 图会回退到封面。
// couponTemplateTypes 置为空数组，表示不参与折扣券。
const FMT_INTENT_PRODUCT = {
  spuId: 'spu_probiotic_10',
  title: '肠道菌群移植（FMT）意向金',
  brief: '',
  price: 2000,
  badge: '',
  couponTemplateTypes: [],
  useThumb: false,
  bannerLength: 1,
  detailPicLength: 1,
  sort: 0,
  minSalePrice: 200000,
  maxSalePrice: 200000,
  soldNum: 0,
  spuStockQuantity: 99999,
  status: 0,
  isPutOnSale: 0,
  specList: [],
  skuList: [
    {
      skuId: 'spu_probiotic_10_sku1',
      pictureSkuId: 'sku1',
      usePicture: false,
      specInfo: [],
      priceInfo: [
        { priceType: 1, price: '200000' },
      ],
      stockInfo: { stockQuantity: 9999, safeStockQuantity: 0, soldQuantity: 0 },
    },
  ],
};

// 非破坏性：仅当商品不存在时创建，避免覆盖后台已配置的员工价/优惠券等。
async function ensureFmtIntentProduct() {
  return Product.findOrCreate({
    where: { spuId: FMT_INTENT_PRODUCT.spuId },
    defaults: FMT_INTENT_PRODUCT,
  });
}

// 下架「肠道菌群移植（FMT）意向金」：保留商品物料，仅对用户隐藏（status=0 下架）。
// 幂等，每次启动都会确保该商品处于下架状态，避免 findOrCreate 无法更新已存在记录。
async function takeFmtIntentProductOffSale() {
  return Product.update(
    { status: 0, isPutOnSale: 0 },
    { where: { spuId: FMT_INTENT_PRODUCT.spuId } }
  );
}

// 下架「肠道菌群检测套装（1788）」(spu_probiotic_08)：保留商品物料，仅对用户隐藏（status=0 下架）。
// 幂等，每次启动都会确保该商品处于下架状态，避免 /api/products/seed 重新上架。
async function takeProbioticKitOffSale() {
  return Product.update(
    { status: 0, isPutOnSale: 0 },
    { where: { spuId: 'spu_probiotic_08' } }
  );
}

// 「喷喷呱呱叫」新商品线：3 个 SPU / 5 个 SKU（刮痧液、通经络精华有 30ml/60ml 双规格，眼部精华单规格）。
// 图片约定见 productPictures.js：云存储 goodsPicture/<spuId>/bannerN.png、detailN.png、thumb.png、<skuId>.png。
const PENGPENG_SIZE_SPEC = (values) => ({
  specId: 'spec_size',
  title: '规格',
  specValueList: values.map((item) => ({ specValueId: item.id, specValue: item.label, image: '' })),
});
const penpengSku = (skuId, specValueId, priceFen, { usePicture = false } = {}) => ({
  skuId,
  pictureSkuId: usePicture ? skuId : 'sku1',
  usePicture,
  specInfo: specValueId ? [{ specId: 'spec_size', specValueId }] : [],
  priceInfo: [{ priceType: 1, price: String(priceFen) }],
  stockInfo: { stockQuantity: 9999, safeStockQuantity: 0, soldQuantity: 0 },
});
const PENGPENG_PRODUCTS = [
  {
    spuId: 'spu_pengpeng_guasha',
    title: '喷喷呱呱叫 刮痧液',
    brief: '',
    price: 128,
    badge: '',
    couponTemplateTypes: null,
    couponConfigVersion: 2,
    useThumb: true,
    usePicture: true,
    bannerLength: 5,
    detailPicLength: 4,
    sort: 110,
    minSalePrice: 12800,
    maxSalePrice: 22800,
    soldNum: 0,
    spuStockQuantity: 99999,
    isPutOnSale: 1,
    specList: [PENGPENG_SIZE_SPEC([
      { id: 'size_30ml', label: '30ml' },
      { id: 'size_60ml', label: '60ml' },
    ])],
    skuList: [
      penpengSku('spu_pengpeng_guasha_30ml', 'size_30ml', 12800, { usePicture: true }),
      penpengSku('spu_pengpeng_guasha_60ml', 'size_60ml', 22800, { usePicture: true }),
    ],
  },
  {
    spuId: 'spu_pengpeng_tongjingluo',
    title: '喷喷呱呱叫 通经络精华',
    brief: '',
    price: 168,
    badge: '',
    couponTemplateTypes: null,
    couponConfigVersion: 2,
    useThumb: true,
    usePicture: false,
    bannerLength: 4,
    detailPicLength: 3,
    sort: 100,
    minSalePrice: 16800,
    maxSalePrice: 28600,
    soldNum: 0,
    spuStockQuantity: 99999,
    isPutOnSale: 1,
    specList: [PENGPENG_SIZE_SPEC([
      { id: 'size_30ml', label: '30ml' },
      { id: 'size_60ml', label: '60ml' },
    ])],
    skuList: [
      penpengSku('spu_pengpeng_tongjingluo_30ml', 'size_30ml', 16800),
      penpengSku('spu_pengpeng_tongjingluo_60ml', 'size_60ml', 28600),
    ],
  },
  {
    spuId: 'spu_pengpeng_yanbu',
    title: '喷喷呱呱叫 眼部精华',
    brief: '',
    price: 486,
    badge: '',
    couponTemplateTypes: null,
    couponConfigVersion: 2,
    useThumb: true,
    usePicture: false,
    bannerLength: 6,
    detailPicLength: 3,
    sort: 90,
    minSalePrice: 48600,
    maxSalePrice: 48600,
    soldNum: 0,
    spuStockQuantity: 99999,
    isPutOnSale: 1,
    specList: [],
    skuList: [
      penpengSku('spu_pengpeng_yanbu_30ml', null, 48600),
    ],
  },
];

// 非破坏性：仅当商品不存在时创建，避免覆盖后台已配置的员工价/优惠券等。
async function ensurePengpengProducts() {
  for (const product of PENGPENG_PRODUCTS) {
    await Product.findOrCreate({
      where: { spuId: product.spuId },
      defaults: product,
    });
  }
}

// 数据库初始化方法
async function init() {
  for (const model of syncModels) {
    await model.sync(shouldAlterTables ? { alter: true } : {});
  }

  if (!shouldAlterTables) {
    await ensureOnlineSchema();
  }
  await migrateLegacyUserRemarkNames();
  await migrateLegacyCouponProductRelations();
  await ensureFmtIntentProduct();
  await takeFmtIntentProductOffSale();
  await takeProbioticKitOffSale();
  await ensurePengpengProducts();
}

// 导出初始化方法和模型
module.exports = {
  init,
  FMT_INTENT_PRODUCT,
  Counter,
  User,
  UserAvatar,
  Product,
  Address,
  CartItem,
  Order,
  AfterSale,
  AdminWhitelist,
  SalesProfile,
  UserSalesBinding,
  UserSalesBindingRecord,
  InviteScene,
  UserInviteSceneBinding,
  CouponTemplate,
  CouponProductRelation,
  CouponRecord,
  CouponShareRecord,
  HomeAsset,
  HomeBanner,
  AdminAccount,
  ContentPage,
  ContentBlock,
  SubscribeRecord,
};
