import toast, { Toast } from 'react-hot-toast';

export const notify = {
    success: (message: string, signature?: string) => {
        toast.success((t) => (
            <div onClick={() => toast.dismiss(t.id)}>
                {message}
                {signature && (
                    <div style={{ marginTop: '5px', fontSize: '0.8rem' }}>
                        <a
                            href={`https://solscan.io/tx/${signature}?cluster=devnet`}
                            target="_blank"
                            rel="noreferrer"
                            style={{ color: '#14F195', textDecoration: 'underline' }}
                        >
                            View on Solscan
                        </a>
                    </div>
                )}
            </div>
        ), {
            style: {
                background: '#1a1a1a',
                color: '#fff',
                border: '1px solid #14F195',
            },
            duration: 5000,
        });
    },
    error: (message: string, error?: any) => {
        console.error(error);
        let errorMsg = message;
        if (error?.message) {
            errorMsg = `${message}: ${error.message}`;
        }

        toast.error((t) => (
            <div onClick={() => toast.dismiss(t.id)}>
                {errorMsg}
            </div>
        ), {
            style: {
                background: '#1a1a1a',
                color: '#fff',
                border: '1px solid #FF5555',
            },
            duration: 5000,
        });
    },
    loading: (message: string) => {
        return toast.loading(message, {
            style: {
                background: '#1a1a1a',
                color: '#fff',
                border: '1px solid #9945FF',
            },
        });
    },
    dismiss: (id: string) => {
        toast.dismiss(id);
    }
};
