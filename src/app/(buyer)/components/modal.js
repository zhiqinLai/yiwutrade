
// /app/(buyer)/buyer/components/modal

import { isNull } from '@/lib/utils';
import { Modal, Button, Typography, Input, Row, Col, Spin, message, Select, Space } from 'antd';
import { forwardRef, useState, useImperativeHandle, useEffect, useRef } from 'react';
import Image from 'next/image';
import _ from 'lodash';
import './modal.scss'
import { useApi } from '@/context/hooks/useApi';
import { countryCodes } from '@/lib/countryCodes'


const { Text } = Typography;


const AccountModal = forwardRef((props, ref) => {


    const api = useApi();

    const [loading, setLoading] = useState(false);

    const [openModal, setOpenModal] = useState(false);
    const [titleModal, setTitleModal] = useState('');
    const [modalContent, setModalContent] = useState(null);

    // 校验 or 提交
    const [modalType, setModalType] = useState('continue');
    // 校验类型 手机号码 or 邮箱
    const [verifyType, setVerifyType] = useState('Mobile');

    // 弹窗表单类型   手机号码 or 邮箱
    const [formModal, setFormModal] = useState(null);

    // 是否是新增
    const [isSet, setIsSet] = useState(false);

    // 新邮箱
    const [newEmail, setNewEmail] = useState('');
    const [emailErrorText, setEmailErrorText] = useState('');
    // 新手机号国家码
    const [newCountryCode, setNewCountryCode] = useState('+86');
    // 新手机号
    const [newMobile, setNewMobile] = useState('');
    const [mobileErrorText, setMobileErrorText] = useState('');

    // 验证码
    const [verificationCode, setVerificationCode] = useState('');
    // 验证码错误信息
    const [codeErrorText, setCodeErrorText] = useState('');

    // 是否挂载
    const [isMounted, setIsMounted] = useState(false);

    // 国家地区
    const [countryRegionOptions, setCountryRegionOptions] = useState([]);


    const [countdown, setCountdown] = useState(0); // 倒计时秒数
    const countdownRef = useRef(null); // 存储定时器引用



    const [pwd, setPwd] = useState('');
    const [pwdErrorText, setPwdErrorText] = useState('');
    const [newPwd, setNewPwd] = useState('');
    const [newPwdErrorText, setNewPwdErrorText] = useState('');


    /**
     * 自定义hook：只在组件挂载后执行effect
     * @param {function} callback - 回调函数
     * @param {array} dependencies - 依赖项数组
     */
    const useMountedEffect = (callback, dependencies) => {
        useEffect(() => {
            if (!isMounted) {
                setIsMounted(true);
                return;
            }
            callback();
        }, dependencies);
    };

    /**
     * 打开弹窗方法
     * @param {string} title - 弹窗标题
     * @param {string} type - 弹窗类型 (email/mobile/password)
     * @param {ReactNode} content - 弹窗内容
     */
    const handleOpenModal = (title, type, content) => {
        const user = props.userInfo || {};

        // 根据类型设置验证方式和是否为新增
        const typeHandlers = {
            email: () => {
                setVerifyType(user.email ? 'Email' : 'Mobile');
                setIsSet(!user.email);
            },
            mobile: () => {
                setVerifyType(user.mobile ? 'Mobile' : 'Email');
                setIsSet(!user.mobile);
            },
            password: () => {
                setVerifyType(user.mobile ? 'Mobile' : 'Email');
                setIsSet(false);
            }
        };

        typeHandlers[type]?.();
        setTitleModal(title);
        setFormModal(type);
        setModalContent(content);
        setOpenModal(true);
        setCodeErrorText('');
    };

    // 暴露方法给父组件
    useImperativeHandle(ref, () => ({
        handleOpenModal
    }));


    /**
     * 获取国家区号列表
     */
    const getCountryCode = () => {
        if (countryRegionOptions.length === 0) {
            setCountryRegionOptions(countryCodes);
        }
    };

    // 关闭弹窗
    const closeModal = () => {
        setLoading(false)
        setVerificationCode('');
        setCodeErrorText('');
        setCountdown(0)
        setModalType('continue');
        setOpenModal(false);
    }

    // 倒计时逻辑
    useEffect(() => {

        if (countdown > 0) {
            countdownRef.current = setTimeout(() => {
                setCountdown(countdown - 1);
            }, 1000);
        } else if (countdownRef.current) {
            clearTimeout(countdownRef.current);
            countdownRef.current = null;
        }

        // 组件卸载时清除定时器
        return () => {
            if (countdownRef.current) {
                clearTimeout(countdownRef.current);
            }
        };
    }, [countdown]);

    /**
     * 继续操作 - 验证验证码
     */
    const handleContinue = _.debounce(async () => {
        const { userInfo } = props;

        try {
            if (isNull(verificationCode)) {
                setCodeErrorText('Please enter the verification code');
                return;
            }
            setLoading(true);
            setCodeErrorText('');

            const apiName = verifyType === 'Mobile'
                ? 'mtop.user.checkVeriCodeByUpdatePhone'
                : 'mtop.user.checkVeriCodeByUpdateEmail';

            const params = verifyType === 'Mobile'
                ? { countryCode: userInfo?.countryCode, phone: userInfo?.mobile, verificationCode }
                : { email: userInfo?.email, verificationCode };

            await api.authGet(apiName, { data: params }, { cache: false });
            setModalType('Submit');

            setCountdown(0);
            setVerificationCode('');

            if (formModal === 'mobile') {
                getCountryCode();
            }
        } catch (error) {
            message.error(error.msg || 'Verification failed');
            setCodeErrorText(error.msg || 'Verification failed');
        } finally {
            setLoading(false);
        }
    }, 300);


    const handleSubmit = _.debounce(async () => {

        try {

            let data = {},
                //                   108002_绑定手机号码（邮箱）                   108005_更换手机号码邮箱
                apiName = isSet ? 'mtop.user.i18n.bindMobileEmail' : 'mtop.user.i18n.updateUserPhoneEmail';

            if (formModal != 'password') {
                if (isNull(verificationCode)) {
                    setCodeErrorText('Please enter the verification code');
                    return
                }

                data.verificationCode = verificationCode;
            }

            if (formModal == 'mobile') {
                if (isNull(newMobile) || isNull(newCountryCode)) {
                    message.error('Please enter a New Mobile Number and Country Code');
                    return;
                }

                data.countryCode = newCountryCode;
                data.type = 1;
                data[isSet ? 'phone' : 'newPhone'] = newMobile;

            } else if (formModal == 'email') {
                if (isNull(newEmail)) {
                    message.error('Please enter a New Email');
                    return;
                }

                data.type = 2;
                data[isSet ? 'email' : 'newEmail'] = newEmail;
            } else if (formModal == 'password') {
                //               108006_更换密码
                apiName = 'mtop.user.i18n.updatePwd';

                if (pwd !== newPwd) {

                    setNewPwdErrorText('The new password that you entered do not match!')

                    return;
                }

                data.newPwd = newPwd;

            }

            setLoading(true);
            await api.authPost(apiName, { ...data });
            message.success('Modified successfully');
            props?.updateInfo?.();
            closeModal();

        } catch (error) {
            console.log("🚀 ~ handleSubmit ~ error:", error)
            message.error(error?.msg || 'Submission failed');
        } finally {
            setLoading(false);
        }

    }, 300)


    /**
     * 渲染用户邮箱信息，对邮箱进行部分隐藏处理
     * @returns {string} 处理后的邮箱字符串或占位符'-'
     */
    const renderEmail = () => {
        return props.userInfo?.email ? props.userInfo?.email.replace(/(?<=.).(?=[^@]*?.@)/g, '*') : '-';
    };

    /**
     * @description 隐藏手机号码
     * @returns 133****3333
     */
    const renderMobile = () => {

        let { userInfo } = props;

        return userInfo?.mobile
            ? `${userInfo?.countryCode} ${userInfo?.mobile.replace(
                /(\d{3})\d{4}(\d{4})/,
                '$1****$2',
            )}`
            : '-';
    };

    /**
     * @description 验证密码
     * @param {string} val
     * @returns {boolean}
     * @description 密码长度为8-20位，包含数字、字母、特殊字符
     */
    const validatePassword = val => {
        const PASSWORD_PATTERN = /^(?:(?=.*\d)(?=.*[a-zA-Z])|(?=.*\d)(?=.*[\W_])|(?=.*[a-zA-Z])(?=.*[\W_])).{8,20}$/;
        return PASSWORD_PATTERN.test(val)
    }

    // 表单验证逻辑
    useMountedEffect(() => {
        if (verificationCode) setCodeErrorText('');
        if (newMobile) setMobileErrorText('');
        if (newEmail) setEmailErrorText('');
        if (validatePassword(newPwd)) setNewPwdErrorText('');
        if (validatePassword(pwd)) setPwdErrorText('');
    }, [verificationCode, newMobile, newEmail, newPwd, pwd]);

    /**
     * 更新输入框值
     * @param {string} val - 输入值
     * @param {string} type - 输入类型 (code/newEmail/newMobile/pwd/newPwd)
     */
    const changeInp = (val, type) => {
        const setters = {
            code: setVerificationCode,
            newEmail: setNewEmail,
            newMobile: setNewMobile,
            pwd: setPwd,
            newPwd: setNewPwd
        };
        setters[type]?.(val);
    };


    const switchVerifyType = () => {
        setVerifyType(verifyType == 'Mobile' ? 'Email' : 'Mobile');
        setVerificationCode('');
    };

    /**
     * 渲染获取验证码组件
     */
    const renderGetCode = () => {

        if (modalType == 'Submit' && formModal == 'password') {
            return null
        }

        let { userInfo } = props;

        return <>
            <Row gutter={8}>
                <Col span={16}>
                    <Input placeholder='Verification Code' status={codeErrorText ? 'error' : ''} value={verificationCode} onChange={(e) => changeInp(e.target.value, 'code')} />
                    <p className='p_error'>{codeErrorText}</p>
                </Col>
                <Col span={8}>
                    <Button onClick={() => getCode()} disabled={countdown > 0}>{countdown > 0 ? `${countdown} s` : 'Get verification code'}</Button>
                </Col>
            </Row>
            {
                modalType != 'Submit' && userInfo?.mobile && userInfo?.email && <div className="center-item">
                    <Button type="link" onClick={() => switchVerifyType()}>
                        Verify with{' '}
                        {verifyType != 'Email' ? 'Email' : 'Mobile number'} &gt;
                    </Button>
                </div>
            }

        </>
    }

    /**
     * 渲染国家区号选择器
     */
    const prefixSelector = <Select
        popupMatchSelectWidth={300}
        width={200}
        placeholder="Please select countryCode"
        showSearch
        value={newCountryCode}
        options={countryRegionOptions}
        fieldNames={{ value: 'code', label: 'code' }}
        optionFilterProp="name"
        onChange={(v) => setNewCountryCode(v)}
        optionRender={(option) => (
            <Space>
                <Image src={option.data.flag} width={40} height={20} alt={option.data.name} />
                {option.data.name}
                <span>{option.data.code}</span>
            </Space>
        )} />

    /**
     * 获取验证码的异步函数
     *
     * 根据不同的业务场景（继续操作/提交新增修改）和验证类型（手机/邮箱）调用不同的验证码获取接口
     *
     * 函数逻辑：
     * 1. 根据modalType区分是继续操作还是提交新增/修改
     * 2. 根据verifyType/formModal区分是手机验证还是邮箱验证
     * 3. 调用对应的接口获取验证码
     *
     * @async
     * @throws {Error} 当接口调用失败时会抛出错误并显示错误消息
     */
    const getCode = _.debounce(async () => {

        const { userInfo } = props;

        try {

            // 校验
            if (modalType == 'continue') {
                // 校验阶段获取验证码
                const apiName = verifyType === 'Mobile'
                    // 100023_更换手机号时获取验证码
                    ? 'mtop.user.getVeriCodeByUpdatePhone'
                    // 100023_2_更换邮箱时获取验证码
                    : 'mtop.user.getVeriCodeByUpdateEmail';

                const params = verifyType === 'Mobile'
                    ? { countryCode: userInfo.countryCode, phone: userInfo.mobile }
                    : {};

                await api.authGet(apiName, { data: params }, { cache: false });

            } else {
                // 提交 新增或者修改 获取验证码

                // 手机号码
                if (formModal == 'mobile') {

                    if (isNull(newMobile) || isNull(newCountryCode)) {
                        message.error('Please enter a New Mobile Number and Country Code');
                        return;
                    }

                    //   新增
                    const apiName = isSet
                        ? 'mtop.app.getVerificationCode'
                        : 'mtop.user.i18n.getVeriCodeByUpdateMobileEmail';

                    const type = isSet ? 16 : 1;
                    await api.authGet(apiName, {
                        data: { countryCode: newCountryCode, phone: newMobile, type }
                    }, { cache: false });

                } else {
                    if (isNull(newEmail)) {
                        message.error('Please enter a New Email Address');
                        return;
                    }

                    const type = isSet ? 6 : 3;

                    await api.authGet('mtop.app.getEmailCode', { data: { email: newEmail, type } }, { cache: false });
                }
            }

            setCountdown(60); // 启动60秒倒计时

        } catch (error) {
            message.error(error.msg || 'Failed to get verification code');
        }

    }, 300)


    /**
     * 渲染密码修改表单
     */
    const renderPassword = <>
        <p className='p_tips_title'>Setting new password</p>

        <div className='p_tips'>
            <Input.Password
                placeholder="Please enter the New Password"
                value={pwd}
                onChange={(e) => changeInp(e.target.value, 'pwd')}
                status={pwdErrorText ? 'error' : ''} />
            <p className='p_error'>{pwdErrorText}</p>
        </div>

        <div className='p_tips'>
            <Input.Password
                placeholder="Please enter the New Password"
                value={newPwd}
                onChange={(e) => changeInp(e.target.value, 'newPwd')}
                status={newPwdErrorText ? 'error' : ''} />
            <p className='p_error'>{newPwdErrorText}</p>
        </div>

        <p className="tips-text">· 8 to 20 characters</p>
        <p className="tips-text">
            · At least two of following: letters, numbers, symbols
        </p>
    </>

    /**
     * 渲染邮箱/手机号修改表单
     */
    const renderCommitEmailPhone = <>
        <p className='p_tips'>After successful replacement, you can log in with your new {formModal == 'mobile' ? 'mobile number' : 'email address'}</p>

        {
            formModal == 'mobile' ?
                <div className='p_tips'>
                    <Input type='number' placeholder='Please enter the New Mobile Number' value={newMobile} onChange={(e) => changeInp(e.target.value, 'newMobile')} addonBefore={prefixSelector} status={mobileErrorText ? 'error' : ''} />
                    <p className='p_error'>{mobileErrorText}</p>
                </div>
                :
                <div className='p_tips'>
                    <Input type='email' placeholder='Please enter the New Email Address' value={newEmail} onChange={(e) => changeInp(e.target.value, 'newEmail')} />
                    <p className='p_error'>{emailErrorText}</p>
                </div>
        }
    </>

    // 按钮组件
    const continueBtn = (
        <Button key="Continue" onClick={() => handleContinue()}>
            Continue
        </Button>
    );
    const submitBtn = (
        <Button key="Submit" onClick={() => handleSubmit()}>
            Submit
        </Button>
    );

    return (
        <Modal
            width={600}
            title={titleModal}
            open={openModal}
            onCancel={() => closeModal()}
            footer={[modalType == 'continue' ? continueBtn : submitBtn]}
        >
            <Spin spinning={loading}>
                <div className='modal_verify_warp'>

                    {
                        modalType == 'continue' ?
                            <>
                                <div className='p_tips'>Please verify your identity to ensure account security.</div>
                                <div className='p_tips'>
                                    Verify {verifyType == 'Mobile' ? 'Mobile Number' : 'Email Address'} : <Text strong>{verifyType == 'Mobile' ? renderMobile() : renderEmail()}</Text>
                                </div>
                            </>
                            :

                            formModal == 'password' ?
                                renderPassword
                                :
                                renderCommitEmailPhone
                    }
                    {renderGetCode()}
                    {modalContent}
                </div>
            </Spin>
        </Modal>
    );
})

export default AccountModal;