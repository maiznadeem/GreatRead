import { useState, useEffect } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useLocation } from 'react-router-dom';
import PlanPicker from '../features/notes/PlanPicker';
import PagePreview from '../features/notes/PagePreview';
import { useNotes } from "../features/notes/NotesContext";
import { getPlan, needsCategoryChoice } from '../features/notes/plans';
import { exampleBooks } from '../features/notes/examples';
import ExampleNote from '../features/notes/ExampleNote';
import Checkout from '../features/notes/Checkout';
import NotesCatalogue from '../features/notes/NotesCatalogue';
import CategoriesDialog from '../features/notes/CategoriesDialog';
import { getPaymentDetails } from '../api/client';
import { loadRecaptcha } from '../api/recaptcha';

const POLL_INTERVAL_MS = 4000;
const POLL_TIMEOUT_MS = 90000;

export default function NotesPage() {

    const location = useLocation();
    const queryParams = new URLSearchParams(location.search);
    const sessionId = queryParams.get('id');

    const { planId, setPlanId, plan, previewOptions, setPreviewOptions, notesCategories, setNotesBooks, setNotesCategories, setUrls, setUrlsLoading } = useNotes();

    const [openModal, setOpenModal] = useState(false);
    // idle | loading | preparing | ready | error
    const [paymentStatus, setPaymentStatus] = useState(sessionId ? 'loading' : 'idle');
    const [paymentError, setPaymentError] = useState('');
    const [attempt, setAttempt] = useState(0);

    useEffect(() => { loadRecaptcha(); }, []);

    const handleRetry = () => {
        setPaymentError('');
        setPaymentStatus('loading');
        setAttempt((prev) => prev + 1);
    };

    // Picking the chosen plan again deselects it; a plan limited to some categories asks for them first.
    const handlePlanClick = (id) => {
        setNotesBooks([]);
        setPlanId(id === planId ? null : id);
        setNotesCategories([]);
        if (id !== planId && needsCategoryChoice(getPlan(id))) {
            setOpenModal(true);
        }
    };

    const handleModalClose = () => {
        setNotesBooks([]);
        setPlanId(null);
        setNotesCategories([]);
        setOpenModal(false);
    };

    const handleCategoryConfirm = () => {
        setOpenModal(false);
    };

    useEffect(() => {
        if (!sessionId) return undefined;

        let cancelled = false;
        let timer;
        let applied = false;
        const startedAt = Date.now();

        const finish = (status, message = '') => {
            setUrlsLoading(false);
            setPaymentStatus(status);
            setPaymentError(message);
        };

        const poll = async () => {
            try {
                const data = await getPaymentDetails(sessionId);
                if (cancelled) return;

                if (!data.fetchedBefore && !applied) {
                    applied = true;
                    setPlanId(data.selectedButton);
                    setPreviewOptions(data.previewOptions);
                    setNotesBooks(data.books);
                    setNotesCategories(data.categories);
                }

                // Stripe's cancel_url also lands here: an unpaid payment just restores the selection.
                if (!data.success) {
                    finish('idle');
                    return;
                }

                if (data.generationFailed) {
                    finish('error', "We couldn't prepare your notes. Please try again.");
                    return;
                }

                if (data.urls?.length > 0 && !data.processing) {
                    setUrls({
                        address: data.urls,
                        timeCreated: data.urlsGeneratedAt || data.createdAt,
                    });
                    finish('ready');
                    return;
                }

                if (Date.now() - startedAt >= POLL_TIMEOUT_MS) {
                    finish('error', 'Your notes are taking longer than expected to prepare. Please try again in a moment.');
                    return;
                }

                setUrlsLoading(true);
                setPaymentStatus('preparing');
                timer = setTimeout(poll, POLL_INTERVAL_MS);
            } catch (error) {
                if (cancelled) return;
                console.error('Error fetching payment details:', error);
                finish('error', error.message || 'Something went wrong while loading your notes. Please try again.');
            }
        };

        setUrlsLoading(true);
        poll();

        return () => {
            cancelled = true;
            clearTimeout(timer);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sessionId, attempt]);

    return (
        <Box component="section" sx={{ my: { xs: 3, sm: 10 }, mx: { xs: 2, sm: 4 }, minHeight: "100vh" }}>
            <Stack sx={{ width: "100%", alignItems: "center", justifyContent: "center" }}>
                {(paymentStatus === 'loading' || paymentStatus === 'preparing') && (
                    <Alert
                        severity="info"
                        role="status"
                        icon={<CircularProgress size={20} />}
                        sx={{ mb: 3 }}
                    >
                        {paymentStatus === 'preparing'
                            ? 'Preparing your notes. This can take up to a minute, please keep this page open.'
                            : 'Checking your payment...'}
                    </Alert>
                )}
                {paymentStatus === 'error' && (
                    <Alert
                        severity="error"
                        sx={{ mb: 3 }}
                        action={
                            <Button variant="contained" color="accent" size="small" onClick={handleRetry}>
                                Try again
                            </Button>
                        }
                    >
                        {paymentError}
                    </Alert>
                )}
                <Box sx={{ width: "100%", maxWidth: 700 }}>
                    <PlanPicker planId={planId} handlePlanClick={handlePlanClick} />
                </Box>
                <CategoriesDialog openModal={openModal} handleModalClose={handleModalClose} handleCategoryConfirm={handleCategoryConfirm} />
                {plan ? (
                    <Box sx={{ width: "100%", overflow: "hidden" }}>
                        <Checkout />
                        {/* Keyed on the plan's scope so a new plan starts the list fresh: page 1, no leftover filters. */}
                        <NotesCatalogue key={`${planId}:${notesCategories.join("|")}`} />
                    </Box>
                ) : (
                    <>
                        <PagePreview previewOptions={previewOptions} setPreviewOptions={setPreviewOptions} />
                        <Box component="section" aria-labelledby="examples-title" sx={{ width: "100%", maxWidth: 1100 }}>
                            <Typography id="examples-title" variant="h2" sx={{ mb: { xs: 2, sm: 3 } }}>
                                Examples
                            </Typography>
                            <Stack spacing={3} sx={{ alignItems: "center", justifyContent: "center" }}>
                                {exampleBooks.map((book) => (
                                    <ExampleNote key={book.title} book={book} />
                                ))}
                            </Stack>
                        </Box>
                    </>
                )}
            </Stack>
        </Box>
    );
}
