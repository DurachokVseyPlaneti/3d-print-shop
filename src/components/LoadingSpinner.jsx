export default function LoadingSpinner({ text = 'Загрузка…' }) {
    return (
        <div className="loading-spinner" style={{ padding: 24, textAlign: 'center' }}>
            <div className="spinner" />
            <p>{text}</p>
        </div>
    );
}