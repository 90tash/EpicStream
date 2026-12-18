import { useId, useRef, useState } from "react";
import { Dialog } from "radix-ui";
import "./management.css";

const actions = {
    create: { title: "Create list", button: "Create" },
    rename: { title: "Rename list", button: "Save name" },
    delete: { title: "Delete list?", button: "Delete list" },
};

export default function ListActionDialog({ action, listName = "", onClose, onSubmit, suggestName }) {
    const [name, setName] = useState(listName);
    const [error, setError] = useState("");
    const inputId = useId();
    const inputRef = useRef(null);
    const cancelRef = useRef(null);
    const previousFocusRef = useRef(null);
    const deleting = action === "delete";
    const { title, button } = actions[action];

    const submit = (event) => {
        event.preventDefault();
        const result = onSubmit(name.trim());
        if (result?.success === false) {
            setError(result.error || "Could not save the list.");
            return;
        }
        onClose();
    };

    return (
        <Dialog.Root open onOpenChange={(open) => { if (!open) onClose(); }}>
            <Dialog.Portal>
                <Dialog.Overlay className="warning-modal-overlay management-dialog-overlay" />
                <Dialog.Content
                    className="warning-modal management-dialog"
                    role={deleting ? "alertdialog" : "dialog"}
                    onOpenAutoFocus={(event) => {
                        previousFocusRef.current = document.activeElement;
                        if (deleting) {
                            event.preventDefault();
                            cancelRef.current?.focus();
                        }
                    }}
                    onCloseAutoFocus={(event) => {
                        if (previousFocusRef.current?.isConnected) {
                            event.preventDefault();
                            previousFocusRef.current.focus();
                        }
                    }}
                >
                    <Dialog.Title className="warning-title">{title}</Dialog.Title>
                    <Dialog.Description className="warning-description">
                        {deleting ? `“${listName}” and its saved items will be removed from My Lists.`
                            : "Choose a name of up to 50 characters."}
                    </Dialog.Description>
                    <form onSubmit={submit}>
                        {!deleting && (
                            <div className="management-dialog-field">
                                <label htmlFor={inputId}>List name</label>
                                <input
                                    id={inputId}
                                    ref={inputRef}
                                    value={name}
                                    maxLength={50}
                                    onChange={(event) => {
                                        setName(event.target.value);
                                        setError("");
                                    }}
                                />
                                {suggestName && (
                                    <button type="button" className="warning-cancel-link" onClick={() => {
                                        setName(suggestName());
                                        setError("");
                                        inputRef.current?.focus();
                                    }}>Suggest a name</button>
                                )}
                            </div>
                        )}
                        {error && <p className="management-dialog-error" role="alert">{error}</p>}
                        <div className="management-dialog-actions">
                            <button type="submit" className="warning-btn-primary" disabled={!deleting && !name.trim()}>
                                {button}
                            </button>
                            <Dialog.Close ref={cancelRef} className="warning-cancel-link">Cancel</Dialog.Close>
                        </div>
                    </form>
                </Dialog.Content>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
