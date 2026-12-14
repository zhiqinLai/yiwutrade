
"use client"

import { useApi } from '@/context/hooks/useApi';
import { Form, Input, Select, Space, Button, message, Spin } from "antd";
import { useEffect, useState, useRef } from "react";
import Image from "next/image";
import AliUpload from "@/components/AliUpload/upload";
import { sourcingRange, frequencyRange, businessTypeRange } from './config'
import _ from 'lodash';
import AccountModal from "@/app/(buyer)/components/modal";
import { maskMobile, maskEmail, isNull } from '@/lib/utils';



export default function ClientWarp(props) {

    const api = useApi();

    const [form] = Form.useForm();

    const isMountedRef = useRef(true);

    const [profile, setProfile] = useState(null);

    const [loading, setLoading] = useState(false);

    const countryRegionOptions = props.countryCodes;
    const categoryRangeOptions = props.categoryRange;

    const mobileValue = Form.useWatch('mobile', form);
    const photoValue = Form.useWatch('photo', form); // 添加照片字段监听
    const passportPhotoValue = Form.useWatch('passportPhoto', form); // 添加护照照片字段监听

    const [selectedBusinessTypes, setSelectedBusinessTypes] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState([]);

    const accountModalRef = useRef();


    const normFile = e => {
        if (Array.isArray(e)) {
            return e;
        }
        return e === null || e === void 0 ? void 0 : e.fileList;
    };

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

        isMountedRef.current = true;

        getUserInfo();

        // 清理函数：组件卸载时标记为未挂载
        return () => {
            isMountedRef.current = false;
        };
    }, [])

    const updateInfo = () => {
        getUserInfo();
    }

    const getUserInfo = async () => {

        try {

            setLoading(true);

            // 获取用户信息 961003_外商信息
            await api.authGet('mtop.user.yibuy.buyerProfile').then(res => {

                if (!isMountedRef.current) return;

                setProfile(res)
                const formattedValues = {
                    ...res,
                    countryCode: res.countryCode,
                    photo: formatFile(res.photo),
                    passportPhoto: formatFile(res.passportPhoto),
                };

                form.setFieldsValue(formattedValues);

                const initialBusinessType = (res.businessType || "")
                    .split(',')
                    .map(item => item.trim())
                    .filter(Boolean); // 过滤空值
                setSelectedBusinessTypes(initialBusinessType);

                const initialCategory = (res.purchasingCategory || "")
                    .split(',')
                    .map(item => item.trim())
                    .filter(Boolean).map(Number);
                setSelectedCategory(initialCategory);

            }).finally(() => {
                if (isMountedRef.current) {
                    setLoading(false);
                }
            }).catch(error => {
                console.log("🚀 ~ getUserInfo ~ error:", error)
                message.error(error?.msg || 'Failed to fetch user info');
            });

        } catch (error) {
            console.log("🚀 ~ getUserInfo ~ error:", error)
            message.error(error?.msg);
        }
    }

    const handleBusinessTypeClick = (itemValue) => {
        const isSelected = selectedBusinessTypes.includes(itemValue);

        if (!isSelected && selectedBusinessTypes.length >= 4) {
            message.warning('Select up to 4 business types ！！！');
            return;
        }

        const newSelected = isSelected
            ? selectedBusinessTypes.filter(v => v !== itemValue)
            : [...selectedBusinessTypes, itemValue];

        setSelectedBusinessTypes(newSelected);
        form.setFieldsValue({ businessType: newSelected.join(',') });
    };

    const handleCategoryClick = (itemValue) => {
        const isSelected = selectedCategory.includes(itemValue);

        if (!isSelected && selectedCategory.length >= 10) {
            message.warning('Select up to 10 purchasing categories ！！！');
            return;
        }

        const newSelected = isSelected
            ? selectedCategory.filter(v => v !== itemValue)
            : [...selectedCategory, itemValue];

        setSelectedCategory(newSelected);
        form.setFieldsValue({ purchasingCategory: newSelected.join(',') });
    };


    const onFinish = _.debounce((values) => {

        if (!isMountedRef.current) return; // 添加挂载检查

        let data = {
            ...values,
            photo: values?.photo?.length > 0 && values?.photo?.map((item) => item.url.split('?')[0]).join(',') || '',
            passportPhoto: values?.passportPhoto?.length > 0 && values?.passportPhoto?.map((item) => item.url.split('?')[0]).join(',') || '',
        }
        setLoading(true);

        const loadingTimer = setTimeout(() => {
            if (isMountedRef.current) {
                setLoading(false); // 安全兜底：超时自动清除loading
            }
        }, 30000); // 30秒超时

        // 961004_修改外商信息
        api.authPost('mtop.user.yibuy.buyerProfile.modify', { ...data }).then(res => {
            message.success('Submission successful');
        }).catch(err => {
            console.log("🚀 ~ api.authPost ~ err:", err)
            message.error(err?.msg || 'Submission failed');
        }).finally(() => {
            clearTimeout(loadingTimer); // 清除超时计时器
            if (isMountedRef.current) {
                setLoading(false); // 仅在组件挂载时更新状态
            }
        });

    }, 300);

    const handleChangeUser = (type) => {
        let title = ''

        if (type == 'mobile') {
            title = 'Change Mobile Number'
        }

        if (type == 'email') {
            title = 'Change Email Address'
        }

        accountModalRef?.current?.handleOpenModal(title, type)
    }

    return <div className="profile_warp buyer_content">
        <Spin spinning={loading}>
            <Form
                form={form}
                labelCol={{ span: 6 }}
                wrapperCol={{ span: 12 }}
                onFinish={onFinish}
            >

                <div className="title">Personal info</div>
                <>

                    <Form.Item className="pd-r-20" name="photo" label="Photo" getValueFromEvent={normFile}>
                        <AliUpload picDir="1/buy/" max={1} />
                    </Form.Item>

                    <Form.Item
                        className="pd-r-20"
                        label="Name："
                        name="name"
                        rules={[{ required: true, message: 'Please enter Name' }]}>
                        <Input placeholder="Name" />
                    </Form.Item>

                    <Form.Item
                        className="pd-r-20"
                        label="Gender："
                        name="gender">
                        <Select placeholder="Please select Gender">
                            <Select.Option value="0">Female</Select.Option>
                            <Select.Option value="1">Male</Select.Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        className="pd-r-20"
                        label="Country/Region："
                        name="countryRegion"
                    >
                        <Select
                            placeholder="Please select Country/Region"
                            showSearch
                            options={countryRegionOptions}
                            fieldNames={{ value: 'name', label: 'name' }}
                            optionFilterProp="name"
                            optionRender={(option) => (
                                <Space>
                                    <Image src={option.data.flag} width={40} height={20} alt={option.data.name} />
                                    {option.data.name}
                                    <span>{option.data.code}</span>
                                </Space>
                            )} />
                    </Form.Item>

                    <Form.Item
                        className="pd-r-20"
                        label="Wechat ID"
                        name="wechatId"
                    >
                        <Input placeholder="Please enter Wechat ID" />
                    </Form.Item>

                    <Form.Item
                        className="pd-r-20"
                        label="Email："
                        name="email"
                    >
                        <div className="form_item_text">{maskEmail(profile?.email)} <span onClick={() => handleChangeUser('email')}>change</span></div>
                    </Form.Item>


                    <Form.Item
                        className="pd-r-20"
                        label="Mobile Number："
                        name="mobile"
                    >
                        <div className="form_item_text">{profile?.countryCode} {maskMobile(mobileValue)} <span onClick={() => handleChangeUser('mobile')}>change</span></div>
                    </Form.Item>
                </>

                <div className="title">Passport info</div>

                <>
                    <Form.Item
                        className="pd-r-20"
                        label="Passport number"
                        name="passportNumber">
                        <Input placeholder="Please enter Passport number" />
                    </Form.Item>

                    <Form.Item className="pd-r-20" name="passportPhoto" label="Passport photo" getValueFromEvent={normFile}>
                        <AliUpload picDir="1/yibuy/" />
                    </Form.Item>

                </>

                <div className="title">Business info</div>
                <>
                    <Form.Item
                        className="pd-r-20"
                        label="Company name"
                        name="companyName">
                        <Input placeholder="Please enter Company name" />
                    </Form.Item>


                    <Form.Item
                        className="pd-r-20"
                        label="Purchasing category"
                        name="purchasingCategory">
                        <div className="select_check_bx">
                            {categoryRangeOptions.map((item, key) => (
                                <div
                                    className={`check_item ${selectedCategory.includes(item.v) ? 'active' : ''}`}
                                    key={key}
                                    onClick={() => handleCategoryClick(item.v)}
                                >
                                    {item.n}
                                </div>
                            ))}
                        </div>

                    </Form.Item>


                    <Form.Item
                        className="pd-r-20"
                        label="Annual sourcing amount"
                        name="annualSourcingAmount">
                        <Select
                            placeholder="Please select Annual sourcing amount"
                            options={sourcingRange}
                            fieldNames={{ value: 'id', label: 'name' }}
                        />
                    </Form.Item>

                    <Form.Item
                        className="pd-r-20"
                        label="Business type"
                        name="businessType">
                        <div className="select_check_bx">
                            {businessTypeRange.map((item) => (
                                <div
                                    className={`check_item ${selectedBusinessTypes.includes(item.name) ? 'active' : ''}`}
                                    key={item.value}
                                    onClick={() => handleBusinessTypeClick(item.name)}
                                >
                                    {item.name}
                                </div>
                            ))}
                        </div>

                    </Form.Item>

                    <Form.Item
                        className="pd-r-20"
                        label="Purchasing frequency"
                        name="purchasingFrequency">
                        <Select
                            placeholder="Please select Purchasing frequency"
                            options={frequencyRange}
                            fieldNames={{ value: 'id', label: 'name' }}
                        />
                    </Form.Item>

                    <Form.Item
                        className="pd-r-20"
                        label="Invitation code"
                        name="otherInvitationCode">
                        <Input placeholder="Please enter Invitation code" />
                    </Form.Item>
                </>

                <Form.Item label={null}>
                    <Button htmlType="submit" className="submit-btn" color="danger" variant="solid">
                        Submit
                    </Button>
                </Form.Item>
            </Form>
        </Spin>

        <AccountModal ref={accountModalRef} userInfo={profile} updateInfo={updateInfo} />
    </div>
}