
import { Input, message, Modal, Radio } from 'antd';
import { forwardRef, useImperativeHandle, useState } from 'react';
import { useApi } from '@/context/hooks/useApi';
import { isNull } from '@/lib/utils';


const ModalClose = forwardRef(({ onSuccess }, ref) => {

    const [messageApi, contextHolder] = message.useMessage();

    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    const [reason, setReason] = useState('');
    const [reasonOthers, setReasonOthers] = useState('');

    const [closeId, setCloseId] = useState('');


    useImperativeHandle(ref, () => ({
        showModal,
    }));


    const api = useApi();

    const showModal = (id) => {
        setOpen(true);
        setCloseId(id)
    };

    const onClose = () => {
        setReason('')
        setReasonOthers('')
        setOpen(false);
        setCloseId()
    };

    const onOk = async () => {

        if (isNull(reason)) {
            messageApi.error('Please select a reason');
            return;
        }

        if (isNull(reasonOthers) && reason === 'others') {
            messageApi.error('Please enter the reason');
            return;
        }

        let data = {
            id: closeId,
            reason: reason,
        }

        if (reason == 'others') {
            data.reason = reasonOthers;
        }

        try {
            await api.authPost('mtop.order.business.closeSubject', { ...data });
            messageApi.success('Closed Successfully');
            setOpen(false);
            setReason('')
            setReasonOthers('')
            onSuccess?.()
        } catch (error) {
            console.log("🚀 ~ onOk ~ error:", error)
            messageApi.error('Failed to close');
        }

    }


    const onChange = (e) => {
        setReason(e.target.value);
    }

    const style = {
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
    };

    return (
        <Modal
            className="rfq_drawer_warp"
            onCancel={onClose}
            onOk={onOk}
            open={open}
            title="Reason for Closure"
        >
            {contextHolder}
            <Radio.Group
                style={style}
                onChange={onChange}
                value={reason}
                options={[
                    { value: 'Incorrect Information', label: 'Incorrect Information' },
                    { value: 'Received Enough Responses', label: 'Received Enough Responses' },
                    { value: 'The Product Has Been Found Elsewhere', label: 'The Product Has Been Found Elsewhere' },
                    {
                        value: 'others', label: <>
                            <Input.TextArea placeholder="others" value={reasonOthers} onChange={(e) => setReasonOthers(e.target.value)} />
                        </>
                    },

                ]}

            >
            </Radio.Group>
        </Modal>
    );
});

export default ModalClose;
