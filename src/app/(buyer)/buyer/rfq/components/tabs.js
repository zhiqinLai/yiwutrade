
import { Tabs, ConfigProvider } from 'antd';
export default function TabsWrappers({ activeIndex, setActiveIndex }) {


    const items = [
        { label: 'All', key: 0 },
        { label: 'Pending', key: 1 },
        { label: 'Completed', key: 2 },
    ];

    return <ConfigProvider
        theme={{
            components: {
                Tabs: {
                    /* 这里是你的组件 token */
                    colorPrimary: '#222',
                    colorPrimaryBorder: '#222',
                    colorText: '#666',
                    fontSize: 16,
                    fontWeightStrong: 900,
                    colorBorderSecondary: 'transparent'
                },
            }
        }}
    >

        <Tabs defaultActiveKey={activeIndex} onChange={(key) => setActiveIndex(key)} items={items} />
    </ConfigProvider>




}
