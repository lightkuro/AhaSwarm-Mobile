// the address to paint for a picture: the small copy already on the page until the full one has loaded
export function standIn(full: () => string, thumb: () => string | undefined) {
    let ready = $state('');
    $effect(() => {
        const f = full();
        if (!thumb() || !f) {
            return;
        }
        const im = new Image();
        im.onload = im.onerror = () => { ready = f; };
        im.src = f;
        return () => { im.onload = im.onerror = null; };
    });
    return {
        get waiting() { return !!thumb() && ready !== full(); },
        get src() { return this.waiting ? thumb()! : full(); },
    };
}
