import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { createPinia } from 'pinia'

// 1. 引入你需要的组件
import {
    Button,
    Tabbar,
    TabbarItem,
    NavBar,
    Icon,
    NoticeBar,
    Uploader,
    Cell,
    CellGroup,
    RadioGroup,
    Radio,
    Form,
    Field,
    Toast,
    Empty,
    Dialog,
    Tab,
    Tabs,
    List,
    PullRefresh,
    Sticky,
    Divider,
    Cascader,
    Popup,
    Step,
    Steps,
    DatePicker,
    Picker,
    ImagePreview,
    Search,
    Switch,
    Checkbox,
    CheckboxGroup,
    ShareSheet,
    Badge,
    Swipe,
    SwipeItem,
    TextEllipsis,
    Overlay,
    ActionBar,
    ActionBarIcon,
    ActionBarButton,
    FloatingBubble,
    Collapse,
    CollapseItem,
    Popover,
    Stepper,
    Tag,
    Loading,
} from 'vant';

// 2. 引入组件样式
import 'vant/lib/index.css';

import "./assets/css/base.scss";
import "./assets/css/common.scss";
import "./assets/css/reset.scss";

const app = createApp(App)
const pinia = createPinia()

app.use(router)
app.use(pinia)

app.use(Button);
app.use(Tabbar);
app.use(TabbarItem);
app.use(NavBar);
app.use(Icon);
app.use(NoticeBar);
app.use(Uploader);
app.use(Cell);
app.use(CellGroup);
app.use(Radio);
app.use(RadioGroup);
app.use(Form);
app.use(Field);
app.use(Toast);
app.use(Empty);
app.use(Dialog);
app.use(Tab);
app.use(Tabs);
app.use(List);
app.use(PullRefresh);
app.use(Sticky);
app.use(Divider);
app.use(Cascader);
app.use(Popup);
app.use(Step);
app.use(Steps);
app.use(DatePicker);
app.use(Picker);
app.use(ImagePreview);
app.use(Search);
app.use(Switch);
app.use(Checkbox);
app.use(CheckboxGroup);
app.use(ShareSheet);
app.use(Badge);
app.use(Swipe);
app.use(SwipeItem);
app.use(TextEllipsis);
app.use(Overlay);
app.use(ActionBar);
app.use(ActionBarIcon);
app.use(ActionBarButton);
app.use(FloatingBubble);
app.use(Collapse);
app.use(CollapseItem);
app.use(Popover);
app.use(Stepper);
app.use(Tag);
app.use(Loading);
app.mount('#app')
