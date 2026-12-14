
// src/components/AliUpload/upload.js

import { createClientService } from "@/lib/http/client";
import { isNull } from "@/lib/utils";
import { Upload, message } from "antd";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";


const bucketDomain = 'https://public-read-bkt-oss.oss-cn-hangzhou.aliyuncs.com/';

export default function AliUpload(props) {
    const { value, picDir, max = 1, multiple = true, onChange = (fileList) => { }, bucket = 'public-read-bkt-oss', id = '', disabled = false, } = props;

    const [fileList, setFileList] = useState([]);
    const [loading, setLoading] = useState(false);

    // 使用 useRef 存储 OSS 签名结果和初始化状态
    const ossResultRef = useRef(null);
    const isInitializingRef = useRef(false);

    const init = async (forceRefresh = false) => {
        if ((!forceRefresh && ossResultRef.current) || isInitializingRef.current) {
            return ossResultRef.current;
        }

        isInitializingRef.current = true;

        try {
            const result = await createClientService().get(
                'mtop.oss.getH5PolicySign',
                { data: { dir: picDir, bucket } },
                { cache: false }
            );

            // 添加过期时间戳 (当前时间 + 30s)
            result.expireTime = Date.now() + 30 * 1000;
            ossResultRef.current = result;
            return result;
        } catch (error) {
            console.error("OSS初始化失败:", error);
            throw error;
        } finally {
            isInitializingRef.current = false;
        }
    };


    const handleChange = async ({ file, fileList: currentFileList }) => {

        let updatedFileList = [...currentFileList];

        if (file.status === 'uploading') {
            setLoading(true);
        } else if (file.status === 'done') {

            try {

                // // 确保URL正确
                // const imageUrl = file.url?.includes('https')
                //     ? file.url
                //     : bucketDomain + file.url;

                // // 更新文件对象
                // updatedFileList = updatedFileList.map(item => {
                //     if (item.uid === file.uid) {
                //         return {
                //             ...item,
                //             url: imageUrl,          // 确保URL格式正确
                //         };
                //     }
                //     return item;
                // });

                message.success('Upload successful');
            } catch (error) {
            } finally {
                setLoading(false);
            }

        } else if (file.status === 'error') {
            message.error('Upload failed');
            setLoading(false);
        }

        if (updatedFileList?.length > 0) {
            updatedFileList?.map((item) => {
                item.url = item?.url?.includes('https')
                    ? item.url
                    : bucketDomain + item.url;
            });
        }

        setFileList(updatedFileList);

        onChange?.(updatedFileList);
    };

    const beforeUpload = async (file) => {
        // 确保只初始化一次
        if (!ossResultRef.current && !isInitializingRef.current) {
            await init();
        }

        const suffix = file.name.slice(file.name.lastIndexOf('.'));
        file.url = `${picDir}${Date.now()}${Math.trunc(1000000 * Math.random())}${suffix}`;
        return true;
    }

    const getExtraData = async (file) => {
        // 检查签名是否过期（过期前30秒视为过期）
        const isExpired = !ossResultRef.current ||
            (ossResultRef.current.expireTime - Date.now() < 30000);

        // 签名过期时强制刷新
        if (isExpired) {
            try {
                await init(true);
            } catch (e) {
                console.error("刷新OSS签名失败:", e);
                throw new Error("获取上传凭证失败");
            }
        }

        return {
            key: file?.url,
            policy: ossResultRef.current?.policy,
            OSSAccessKeyId: ossResultRef.current?.accessid,
            signature: ossResultRef.current?.signature,
        };
    };

    const uploadProps = {
        action: bucketDomain,
        name: 'file',
        maxCount: max,
        fileList: fileList,
        data: getExtraData,
        onChange: handleChange,
        beforeUpload,
        multiple,
        disabled,
        accept: 'image/*',
    }


    return <Upload listType="picture-card" {...uploadProps}>
        {/* <Image src="https://public-read-bkt-oss.oss-cn-hangzhou.aliyuncs.com/PC/yiwuTrade/shop/icon_uploder_box.png" alt="uploader" width={102} height={102} /> */}
        {fileList.length < max && <Image src="https://public-read-bkt-oss.oss-cn-hangzhou.aliyuncs.com/PC/yiwuTrade/shop/icon_uploder_i.png" alt="uploader" width={50} height={39} />}
    </Upload>
}