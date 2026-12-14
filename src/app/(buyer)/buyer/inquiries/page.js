

import { fetchServerData } from "@/lib/utils";
import InquiryList from "./inquiryList";
import DataBoundary from "@/components/DataBoundary";
import { Skeleton } from "antd";
import './index.scss'

export default async function MyInquiries() {

    return <DataBoundary
        loadingFallback={<Skeleton active paragraph={{ rows: 4 }} />}
        errorFallback={<div className="text-yellow-500">加载失败</div>}
    >
        <InquiryList />
    </DataBoundary>



}