export function initUI() {
    const modal = document.getElementById('modal');
    const img = document.getElementById('modal-img');
    const text = document.getElementById('modal-text');

    document.getElementById('close-btn').addEventListener('click', () => {
        modal.style.display = 'none';
    });

    return {
        open(msg, imgUrl) {
            text.innerText = msg;
            img.src = imgUrl;
            modal.style.display = 'block';
        },
        isOpen() {
            return modal.style.display === 'block';
        }
    };
}