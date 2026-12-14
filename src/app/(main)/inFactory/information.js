

// src/app/inFactory/information.js

'use client'

import AliUpload from "@/components/AliUpload/upload";
import { Form, Input, Select, Button, Space, message, Spin, Row, Col, Flex, Typography } from "antd"

import Image from "next/image"
import _ from 'lodash';
import { useEffect, useState } from "react";
import { useApi } from '@/context/hooks/useApi';
import { isNull } from "@/lib/utils";
import { useRouter } from 'nextjs-toploader/app';




export default function Information(props) {

    const router = useRouter();

    const [form] = Form.useForm();

    const [loading, setLoading] = useState(false);

    const countryRegionOptions = props.countryCodes;

    const api = useApi();

    const formatFile = (url) => {
        if (isNull(url)) {
            return [];
        }

        let urlArr = url.split(','), newArr = [];
        urlArr.map((item, key) => {
            newArr.push({
                uid: `uid_${key + 1}`,                 // 唯一标识
                name: 'existing-file',     // 显示文件名
                status: 'done',            // 上传状态
                url: item                   // 图片地址
            })
        })
        return newArr;

    }


    useEffect(() => {
        try {
            api.authGet('mtop.user.yibuy.onSiteFactoryInit').then(res => {
                form.setFieldsValue({
                    name: res.name,
                    email: res.email,
                    phone: { countryCode: res.countryCode, mobile: res.mobile },
                    passportNumber: res.passportNumber,
                    wechatId: res.wechatId,
                    passportPhoto: formatFile(res.passportPhoto),
                });

                if (!isNull(res.gender)) {
                    form.setFieldsValue({ gender: res.gender + '' })
                }

            })
        } catch (error) {
            console.log("🚀 ~ useEffect ~ error:", error)

        }

    }, [])


    const normFile = e => {
        if (Array.isArray(e)) {
            return e;
        }
        return e === null || e === void 0 ? void 0 : e.fileList;
    };

    const handleCountryChange = (field, value, arr) => {
        // 当 countryRegion 变化时更新 phone.countryCode
        if (field === 'countryRegion') {
            form.setFieldsValue({
                phone: { countryCode: arr.code }
            })
        }
        // 当 phone.countryCode 变化时更新 countryRegion
        // if (field === 'countryCode') {
        //     form.setFieldsValue({
        //         countryRegion: arr.name
        //     })
        // }
    }


    const onFinish = _.debounce((values) => {

        setLoading(true);

        let data = {
            ...values,
            passportPhoto: values?.passportPhoto?.length > 0 && values?.passportPhoto?.map((item) => item.url.split('?')[0]).join(',') || '',
            countryCode: values.phone.countryCode,
            mobile: values.phone.mobile,
            phone: ''
        }

        if (props.shopId) {
            data.shopId = props.shopId; // 如果有 shopId 则添加到数据中
        }

        api.authPost('mtop.user.yibuy.onSiteFactoryAdd', { ...data }).then(res => {
            form.resetFields();
            message.success('Submission successful');
            router.push('/success');
        }).catch(err => {
            console.error("🚀 ~ onFinish ~ err:", err)
            message.error(err?.msg || 'Submission failed');
        }).finally(() => {
            setLoading(false);
        });

    }, 300);


    return <Spin spinning={loading}>
        <Form
            form={form}
            size="large"
            labelCol={{ span: 7 }}
            wrapperCol={{ span: 16 }}
            onFinish={onFinish}
        >
            <div className='content_box'>

                <div className='factory_info_desc'>
                    <img src='https://public-read-bkt-oss.oss-cn-hangzhou.aliyuncs.com/PC/yiwuTrade/shop/factory_from_bg.png' alt='factory_from_bg' className="factory_from_bg" />
                </div>

                <div className='content'>

                    {
                        props.shopId && <div className='factory_info'>
                            <div className='title'>Destination factory</div>
                            <Flex align='center' className='factory_info_item'>
                                <Image className='factory_info_item_img' src={props.shopDetail?.data?.iconUrl || 'https://macdn.microants.cn/app/h5/iyicaibao/assets/avatar.png?x-oss-process=image/resize,w_40'} alt={props.shopDetail?.data?.name} width={75} height={75} />

                                <Flex vertical flex={1} justify='space-around' className='factory_info_item_cont'>
                                    <h3>{props.shopDetail?.data?.name}</h3>
                                    <Typography ellipsis={{ rows: 2 }}>Address: {props.shopDetail?.data?.shopAddress}</Typography>
                                </Flex>
                            </Flex>
                        </div>
                    }

                    <div className='title'>Your Information</div>

                    <Form.Item
                        className="pd-r-20"
                        label="Purchasing product："
                        name="purchasingProduct"
                        rules={[{ required: true, message: 'Please enter Purchasing product' }]}
                    >
                        <Input placeholder="Please enter Purchasing product" maxLength={100} />
                    </Form.Item>

                    <Form.Item
                        className="pd-r-20"
                        label="Name："
                        name="name"
                        rules={[{ required: true, message: 'Please enter Name' }]}
                    >
                        <Input placeholder="Please enter Name" maxLength={40} />
                    </Form.Item>

                    <Form.Item
                        className="pd-r-20"
                        label="Gender："
                        name="gender"
                        rules={[{ required: true, message: 'Please select Gender' }]}>
                        <Select placeholder="Please select Gender">
                            <Select.Option value="0">Female</Select.Option>
                            <Select.Option value="1">Male</Select.Option>
                        </Select>
                    </Form.Item>


                    <Form.Item
                        className="pd-r-20"
                        label="Country/Region："
                        name="countryRegion"
                        rules={[{ required: true, message: 'Please select Country/Region' }]}>
                        <Select
                            placeholder="Please select Country/Region"
                            showSearch
                            options={countryRegionOptions}
                            fieldNames={{ value: 'name', label: 'name' }}
                            optionFilterProp="name"
                            onChange={(v, arr) => handleCountryChange('countryRegion', v, arr)}
                            optionRender={(option) => (
                                <Space>
                                    <Image src={option.data.flag} width={40} height={20} alt={option.data.name} />
                                    {option.data.name}
                                    <span>{option.data.code}</span>
                                </Space>
                            )} />
                    </Form.Item>

                    <Form.Item label="Mobile：" required className="pd-r-20">
                        <Row gutter={16}>
                            <Col span={8}>
                                <Form.Item
                                    name={['phone', 'countryCode']}
                                    noStyle
                                    rules={[{ required: true, message: 'countryCode is required' }]}
                                    width={20}
                                >
                                    <Select
                                        placeholder="Please select countryCode"
                                        showSearch
                                        options={countryRegionOptions}
                                        fieldNames={{ value: 'code', label: 'code' }}
                                        optionFilterProp="name"
                                        onChange={(v, item) => handleCountryChange('countryCode', v, item)}
                                        optionRender={(option) => (
                                            <Space>
                                                <Image src={option.data.flag} width={40} height={20} alt={option.data.name} />
                                                {option.data.name}
                                                <span>{option.data.code}</span>
                                            </Space>
                                        )} />
                                </Form.Item>
                            </Col>
                            <Col span={16}>
                                <Form.Item
                                    name={['phone', 'mobile']}
                                    noStyle
                                    rules={[{ required: true, message: 'mobile is required' }]}
                                >
                                    <Input placeholder="Please enter Mobile" />
                                </Form.Item>
                            </Col>
                        </Row>
                    </Form.Item>

                    <Form.Item
                        className="pd-r-20"
                        label="Email："
                        name="email"
                        rules={[
                            { required: true, message: 'Please enter Email' },
                            {
                                type: 'email',
                                message: 'Please enter the correct email format',
                            },
                        ]}
                    >
                        <Input placeholder="Please enter Email" maxLength={40} />
                    </Form.Item>


                    <Form.Item
                        className="pd-r-20"
                        label="Departure City："
                        name="departureCity"
                        required
                        rules={[{ required: true, message: 'Please enter Departure City' }]}
                    >
                        <Input placeholder="Please enter Departure City" maxLength={40} />
                    </Form.Item>


                    <Form.Item className="pd-r-20" name="wechatId" label="Wechat Id：">
                        <Input placeholder="Please enter wechat ID" maxLength={40} />
                    </Form.Item>

                    <Form.Item className="pd-r-20" name="passportNumber" label="Passport Number：">
                        <Input placeholder="Please enter Passport number" maxLength={40} />
                    </Form.Item>


                    <Form.Item className="pd-r-20" name="passportPhoto" label="Passport photo" getValueFromEvent={normFile}>
                        <AliUpload picDir="2/pro/" />
                    </Form.Item>


                </div>
            </div>
            <Form.Item labelCol={{ span: 0 }} wrapperCol={{ span: 24 }} className="submit-btn-cont">
                <Button htmlType="submit" className="submit-btn" color="danger" variant="solid">
                    Submit
                </Button>
            </Form.Item>
        </Form>
    </Spin>
}