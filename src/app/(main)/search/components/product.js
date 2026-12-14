// app/search/components/product.js
'use client'
import useClientFetch from '@/context/hooks/useClientFetch'
import { ConfigProvider, Radio, Flex, InputNumber, Pagination, Empty, Spin } from 'antd'
import { isNull } from '@/lib/utils'
import { useEffect, useState, useRef } from 'react'
import AsyncSection from '@/components/common/AsyncSection'
import ProductItem from '@/components/common/ProductItem/product'
import { createClientService } from '@/lib/http/client'



export default function Product(props) {
    const { initialError, searchKeyword, productData, filterData, keywordType } = props;

    // 保存初始搜索关键词用于比较
    const initialSearchKeyword = useRef(searchKeyword);

    const { data, error } = useClientFetch({
        apiName: 'mtop.search.yibuy.shop.search',
        params: { searchKeyword, lang: 'en', pageNo: 1, pageSize: 20, keywordType, },
        initialData: productData,
        initialError,
        v: '2.0'
    })

    if (error) throw error;



    const [list, setList] = useState(data?.list?.length ? data.list : []);

    const [sourceValue, setSourceValue] = useState(0);
    const [cateValue, setCateValue] = useState('');

    const [minPrice, setMinPrice] = useState('');
    const [maxPrice, setMaxPrice] = useState('');

    const [pageNo, setPageNo] = useState(1);
    const [page, setPage] = useState(data?.page || { currentPage: 1, totalCount: 0 });

    const [filterSearch, setFilterSearch] = useState({});

    const [requestId, _setRequestId] = useState(data?.responseId || '');
    const requestIdRef = useRef(requestId); // 使用 ref 跟踪最新值

    const abortControllerRef = useRef(null);

    const isInitialMount = useRef(true);

    const [loading, setLoading] = useState(false);

    const [forceUpdate, setForceUpdate] = useState(0);


    // 添加关键词变化标志
    const isKeywordChanged = useRef(false);

    const setRequestId = (value) => {
        _setRequestId(value);
        requestIdRef.current = value;
    };


    // 监听搜索词变化
    useEffect(() => {
        if (searchKeyword !== initialSearchKeyword.current) {
            initialSearchKeyword.current = searchKeyword;
            setPageNo(1);
            setRequestId('');
            setList([]);
            fetchData();
        }
    }, [searchKeyword]);


    useEffect(() => {

        if (isInitialMount.current) {
            isInitialMount.current = false;
            return; // 首次渲染不执行
        }

        fetchData();

        // 清理函数：组件卸载时取消请求
        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };

    }, [pageNo, filterSearch, forceUpdate])

    const fetchData = async () => {

        // 取消之前的请求
        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }

        const controller = new AbortController();
        abortControllerRef.current = controller;

        setLoading(true)

        try {
            const res = await createClientService().get(
                'mtop.search.yibuy.product.search',
                {
                    data: {
                        searchKeyword,
                        lang: 'en',
                        pageNo: pageNo,
                        pageSize: 20,
                        keywordType,
                        requestId: requestIdRef.current,
                        v: '2.0',
                        ...filterSearch
                    },
                    signal: controller.signal
                },
                { v: '2.0' }
            );


            setRequestId(res?.responseId || '');
            setList(res?.list || []);
            setPage(res?.page || { currentPage: 1, totalCount: 0 });

        } catch (error) {
            if (error.name !== 'AbortError') {
                console.error('Fetch products error:', error);
                // 这里可以添加错误处理逻辑，例如显示错误信息
            }
        } finally {
            setLoading(false)
            // 请求完成后清除controller引用
            abortControllerRef.current = null;
        }
    };

    const handleRadioChange = (e, type) => {

        if (type == 'source') {
            setSourceValue(e.target.value);
        } else {
            setCateValue(e.target.value);
        }
    };


    const handleResult = () => {

        // 深拷贝原始值避免污染状态
        let finalMin = minPrice * 100;
        let finalMax = maxPrice * 100;

        // 转换为数值并验证有效性
        const numMin = parseFloat(finalMin);
        const numMax = parseFloat(finalMax);
        const isValidMin = !isNull(numMin);
        const isValidMax = !isNull(numMax);
        // 当两者均为有效数字且 min < max 时交换
        if (isValidMin && isValidMax && numMin > numMax) {

            [finalMin, finalMax] = [finalMax, finalMin];

            setMaxPrice(finalMax);
            setMinPrice(finalMin);
        }

        changeFilterSearch(finalMin, finalMax, sourceValue, cateValue)

    }


    const handleReset = () => {
        setSourceValue(0);
        setCateValue('');
        setMinPrice('');
        setMaxPrice('');

        changeFilterSearch();

    }


    const changeFilterSearch = (priceMin = '', priceMax = '', productSourceType = 0, catIdFilter = '') => {

        const newFilterSearch = {
            priceMin: priceMin == 0 ? '' : priceMin,
            priceMax: priceMax == 0 ? '' : priceMax,
            productSourceType, catIdFilter
        }

        const newRequestId = '';
        setPageNo(1);
        setRequestId(newRequestId);
        setFilterSearch(newFilterSearch);

    }

    return <div className='product_warp'>
        <ConfigProvider
            theme={{
                components: {
                    Radio: {
                        /* 这里是你的组件 token */
                        buttonSolidCheckedActiveBg: 'var(--sub-main-color-red)',
                        buttonSolidCheckedBg: 'var(--sub-main-color-red)',
                        buttonSolidCheckedHoverBg: 'var(--sub-main-color-red)',
                        buttonBg: 'var(--sub-main-color-red)',
                    },
                    Pagination: {
                        colorPrimary: 'var(--sub-main-color-red)',
                    },
                },
            }}
        >
            <div className='box_warp'>
                <Flex className='product_bx '>
                    <div className='filters_bx'>

                        <AsyncSection className='filters_cont' title='Filters'>
                            <div className='filters_item'>
                                <div className='sub_title'>Price(USD)</div>
                                <Flex align='center' className='price_bx'>
                                    <div className='price_item'>
                                        <InputNumber step="0.01" placeholder='Min' className='price_input' value={minPrice} onChange={(e) => setMinPrice(e)} />
                                    </div>
                                    <div className='price_item_split'> - </div>
                                    <div className='price_item'>
                                        <InputNumber step="0.01" placeholder='Max' className='price_input' value={maxPrice} onChange={(e) => setMaxPrice(e)} />
                                    </div>
                                </Flex>
                            </div>
                            <div className='filters_item'>
                                <div className='sub_title'>Category</div>
                                <Radio.Group value={cateValue} onChange={(e) => handleRadioChange(e, 'cate')} className='radio_group'>
                                    <Radio value={""} className='radio_item'>All</Radio>
                                    {filterData?.cates?.map((item, index) => <Radio key={index} value={item.id} className='radio_item'>{item.name}</Radio>)}
                                </Radio.Group>
                            </div>
                            <div className='filters_item'>
                                <div className='sub_title'>Source Type</div>
                                <Radio.Group value={sourceValue} onChange={(e) => handleRadioChange(e, 'source')}>
                                    <Radio value={0} className='radio_item'>All</Radio>
                                    <Radio value={1} className='radio_item'>Spot</Radio>
                                    <Radio value={2} className='radio_item'>Customized</Radio>
                                    {/* {filterData?.productSources?.map((item, index) => <Radio key={index} value={item.id} className='radio_item'>{item.name}</Radio>)} */}
                                </Radio.Group>

                            </div>


                            <div className='filters_btn_group'>
                                <Flex align='center' justify='center' className='filters_btn' onClick={handleReset}>Reset</Flex>
                                <Flex align='center' justify='center' className='filters_btn commit' onClick={handleResult}>Show Results</Flex>
                            </div>
                        </AsyncSection>

                    </div>
                    <div className='product_list_bx'>
                        <Spin spinning={loading}>
                            <AsyncSection className='product_list'>
                                {
                                    list.map((item, index) => <ProductItem key={index} item={item} btnSend={true} />)
                                }
                            </AsyncSection>
                        </Spin>

                        {list.length > 0 ? <Pagination
                            align="center"
                            pageSize={20}
                            current={pageNo}
                            total={page.totalCount}
                            showSizeChanger={false}
                            onChange={(page) => setPageNo(page)} /> :

                            !loading ?
                                <Empty description="No products found" />
                                : null
                        }
                    </div>
                </Flex>
            </div>
        </ConfigProvider>
    </div>
}
