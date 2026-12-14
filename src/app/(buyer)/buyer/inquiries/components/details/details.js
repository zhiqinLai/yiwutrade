
import { Avatar, Button, Drawer, Flex, Image, Space, Typography } from 'antd';
import { forwardRef, useImperativeHandle, useState } from 'react';
import './details.scss';
import { createClientService } from '@/lib/http/client';

const { Paragraph, Title } = Typography;

const Details = forwardRef((props, ref) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [inquiryDesc, setInquiryDesc] = useState({});

  useImperativeHandle(ref, () => ({
    showDrawer,
  }));

  const showDrawer = (reqNo) => {
    setOpen(true);
    setLoading(true);
    getDesc(reqNo);
  };

  const onClose = () => {
    setOpen(false);
  };

  const getDesc = (reqNo) => {
    // 962004_获取询盘详情
    createClientService().get('mtop.order.inquiry.desc.get', {
      data: { reqNo, isBuyer: 1 },
    }).then((res) => {
      setLoading(false);
      setInquiryDesc(res);
    }).catch((err) => {
      console.error("🚀 ~ createClientService ~ err:", err)
    }).finally(() => setLoading(false))
  };

  const renderPrice = () => {
    let arr = inquiryDesc.priceList || [];
    if (arr.length > 1) {
      return `${arr[arr.length - 1].u} ${arr[arr.length - 1].p} - ${arr[0].u} ${arr[0].p
        }`;
    } else if (arr.length == 1) {
      let p = arr[0].p == -1 ? 'Negotiable' : arr[0].p;
      p = processString(p);
      return `${arr[0].u} ${p}`;
    }
    return ``;
  };

  const processString = (str) => {
    let parts = str.split('-');
    if (parts.length === 2 && parts[0] === parts[1]) {
      return parts[0];
    } else {
      return str;
    }
  };

  return (
    <Drawer
      className="inquiry_warp"
      loading={loading}
      width={480}
      placement="right"
      // closable={false}
      onClose={onClose}
      open={open}
      title="Inquiry Details"
      extra={inquiryDesc.replyDesc}
    >
      <div className="details-bx">
        <div className="details-top m-b-10">
          <div className="details-from-text" onClick={() => window.open(`/shop/${inquiryDesc.sid}`)}>
            <Space>
              To: {inquiryDesc.shopName}
            </Space>
          </div>
          <Flex className="product-bx">
            <Image
              src={inquiryDesc.prodPic}
              className="product-img"
              width={80}
              height={80}
            />
            <Flex
              justify="space-around"
              vertical
              className="product-info-detail"
              onClick={() => window.open(`/productdetail/${inquiryDesc.prodId}`)}
            >
              <Paragraph ellipsis={{ rows: 2 }}>
                {inquiryDesc.prodName}
              </Paragraph>
              <div className="product-price">{renderPrice()}</div>
            </Flex>
          </Flex>
        </div>
        <div className="details-content m-b-10">
          <Title level={5}>Detailed Requirments：</Title>
          <div className="details-content-text m-b-10">
            {inquiryDesc.reqContent}
          </div>
          <Flex wrap align="center" className="m-b-10">
            <Image.PreviewGroup>
              <Space style={{ flexWrap: 'wrap' }}>
                {inquiryDesc.reqPic &&
                  inquiryDesc.reqPic
                    ?.split(',')
                    .map((item, key) => (
                      <Image src={item} width={100} height={100} key={key} />
                    ))}
              </Space>
            </Image.PreviewGroup>
          </Flex>
          <div className="details-inquiry-info">
            {inquiryDesc.reqNum && (
              <Flex
                align="center"
                justify="space-between"
                className="details-info-item"
              >
                <div className="label">Quantity </div>
                <div className="value">{inquiryDesc.reqNum}</div>
              </Flex>
            )}
            {inquiryDesc.buyerEmail && (
              <Flex
                align="center"
                justify="space-between"
                className="details-info-item"
              >
                <div className="label">Email </div>
                <div className="value">{inquiryDesc.buyerEmail}</div>
              </Flex>
            )}
            {inquiryDesc.buyerMobile && (
              <Flex
                align="center"
                justify="space-between"
                className="details-info-item"
              >
                <div className="label">Mobile Number </div>
                <div className="value">{inquiryDesc.buyerMobile}</div>
              </Flex>
            )}
            {inquiryDesc.wechat && (
              <Flex
                align="center"
                justify="space-between"
                className="details-info-item"
              >
                <div className="label">WeChat </div>
                <div className="value">{inquiryDesc.wechat}</div>
              </Flex>
            )}
            {inquiryDesc.buyerCountry && (
              <Flex
                align="center"
                justify="space-between"
                className="details-info-item"
              >
                <div className="label">Ship to </div>
                <div className="value">{inquiryDesc.buyerCountry}</div>
              </Flex>
            )}
          </div>
        </div>

        {inquiryDesc.reply && (
          <div className="details-replay-info  m-b-10">
            {inquiryDesc.reply && (
              <Flex
                align="center"
                justify="space-between"
                className="details-info-item"
              >
                <div className="label">Inquiry reply </div>
                <div className="reply-value">{inquiryDesc.reply}</div>
              </Flex>
            )}
            {inquiryDesc.replyPics && (
              <Flex
                align="center"
                justify="space-between"
                className="details-info-item"
              >
                <div className="label">Reply to photos</div>
                <Flex wrap align="center" flex={1}>
                  <Image.PreviewGroup>
                    <Space style={{ flexWrap: 'wrap' }}>
                      {inquiryDesc.replyPics &&
                        JSON.parse(inquiryDesc.replyPics).map(
                          (item, key) => (
                            <Image
                              src={item}
                              width={90}
                              height={90}
                              key={key}
                            />
                          ),
                        )}
                    </Space>
                  </Image.PreviewGroup>
                </Flex>
              </Flex>
            )}
            {inquiryDesc.sellerEmail && (
              <Flex
                align="center"
                justify="space-between"
                className="details-info-item"
              >
                <div className="label">Email </div>
                <div className="value">{inquiryDesc.sellerEmail}</div>
              </Flex>
            )}
            {inquiryDesc.sellerWechat && (
              <Flex
                align="center"
                justify="space-between"
                className="details-info-item"
              >
                <div className="label">Wechat </div>
                <div className="value">{inquiryDesc.sellerWechat}</div>
              </Flex>
            )}
            {inquiryDesc.sellerMobile && (
              <Flex
                align="center"
                justify="space-between"
                className="details-info-item"
              >
                <div className="label">Mobile </div>
                <div className="value">
                  {inquiryDesc.sellerCountryCode}
                  {inquiryDesc.sellerMobile}
                </div>
              </Flex>
            )}
            {inquiryDesc.whatsApp && (
              <Flex
                align="center"
                justify="space-between"
                className="details-info-item"
              >
                <div className="label">WhatsApp </div>
                <div className="value">{inquiryDesc.whatsApp}</div>
              </Flex>
            )}
          </div>
        )}

        <div className="details-reqno-info">
          <Flex
            align="center"
            justify="space-between"
            className="details-info-item"
          >
            <div className="label">Inquiry No. </div>
            <div className="value">{inquiryDesc.reqNo}</div>
          </Flex>
          <Flex
            align="center"
            justify="space-between"
            className="details-info-item"
          >
            <div className="label">Send time </div>
            <div className="value">{inquiryDesc.time}</div>
          </Flex>
        </div>
      </div>
    </Drawer>
  );
});

export default Details;
