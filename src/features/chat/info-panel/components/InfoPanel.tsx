import './InfoPanel.scss'
import Button from "@/shared/components/button.tsx";
import {useTranslation} from "react-i18next";
import {useState, useEffect, Fragment} from "react";
import {useAppDispatch, useAppSelector} from "@/app/store/hooks.ts";
import {outRoom} from "@/features/chat/conversation/api/conversationApi.ts";
import {removeConversation} from "@/features/chat/conversation/store/conversationSlice.ts";
import leaveRoomIcon from "@/shared/assets/leave-room.svg";
import type {UploadedMedia} from "@/features/chat/message/types.ts";
import MediaTile from "./MediaTile.tsx";
import {getStringInitials} from "@/shared/utils/format-string.ts";
import groupIcon from "@/shared/assets/group.svg";

interface InfoPanelProps {
    mediaMessages: UploadedMedia[];
    onClose?: () => void;
}
export default function InfoPanel({ mediaMessages, onClose }: InfoPanelProps) {
    const {t} = useTranslation("infoPanel");
    const imageVideoMessages = mediaMessages.filter(media => media.kind === "image" || media.kind === "video");
    const fileMessages = mediaMessages.filter(media => media.kind === "file");
    const latestImageVideoMessages = imageVideoMessages.slice(0, 6);
    const latestFiles = fileMessages.slice(0, 3);
    const dispatch = useAppDispatch();
    const selectedConversation = useAppSelector(
        (state) => state.conversation.selectedConversation
    );
    const currentUsername = useAppSelector(
        (state) => state.auth.user?.username || null
    );
    const [leaving, setLeaving] = useState(false);
    const [leaveError, setLeaveError] = useState<string | null>(null);

    // lọc ảnh video file trong infor panel
    const [mediaFilter, setMediaFilter] = useState<UploadedMedia["kind"]>("image");
    const filteredMediaMessages = mediaMessages.filter(media => media.kind === mediaFilter);

    const isGroup = selectedConversation?.type === 1;
    const conversationName = selectedConversation?.name || "Minh Anh";

    useEffect(() => {
        setLeaveError(null);
        setLeaving(false);
    }, [selectedConversation?.name, selectedConversation?.type]);

    const handleLeaveRoom = async () => {
        if (!selectedConversation || leaving) return;
        try {
            setLeaving(true);
            setLeaveError(null);
            await outRoom(selectedConversation.name);
            dispatch(removeConversation({name: selectedConversation.name, type: 1}));
            onClose?.();
        } catch (err) {
            const rawMessage = err instanceof Error ? err.message.toLowerCase() : "";
            if (rawMessage.includes("owner")) {
                setLeaveError(t("info-panel.error.leave-owner"));
            } else {
                setLeaveError(t("info-panel.error.leave-default"));
            }
        } finally {
            setLeaving(false);
        }
    };

    // các biến đẻ chueyern tab trong info-panel
    type InfoView = "main" | "media" | "members";
    const [currentView, setCurrentView] = useState<InfoView>("main");

    // lấy ra danh sách thành viên trong nhóm
    const groupMembers = useAppSelector(
        (state) => {
            const conversation = state.message.conversations[conversationName];
            return conversation?.type === 1 ? conversation.user : [];
        }
    );

    const grantUserRole = (name: string) => {
        if (name === currentUsername) {
            return t("info-panel.role.leader");
        }
    };

    // ---- xử lý chuyển đổi tab
    const handleViewAllFiles = () => {
        setMediaFilter("file");
        setCurrentView("media");
    };

    const handleViewAllImage = () => {
        setMediaFilter("image");
        setCurrentView("media");
    };

    const handleViewAllMembers = () => {
        setCurrentView("members");
    };

    useEffect(() => {
        if (selectedConversation?.type !== 1) {
            setCurrentView("main");
        }
    }, [selectedConversation?.type]);


    return (
        <aside className={`info-panel${currentView !== "main" ? " info-panel--media" : ""}`}>
            <div className={"info-panel__content"}>
                {currentView === "media" ? (
                    <>
                        <header className="info-panel__media-header">
                            <button type="button" className="info-panel__back" onClick={() => setCurrentView("main")}>
                                <i className="fa-solid fa-arrow-left" aria-hidden="true"/>
                            </button>
                            <h3>{t("info-panel.title.storage")}</h3>
                        </header>
                        {/* lọc 3 media */}
                        <div className="media-gallery__filters" role="group" aria-label={t("info-panel.filter.label")}>
                            {(["image", "video", "file"] as const).map(filter => (
                                <button
                                    key={filter}
                                    type="button"
                                    className={`media-gallery__filter${mediaFilter === filter ? " is-active" : ""}`}
                                    aria-pressed={mediaFilter === filter}
                                    onClick={() => setMediaFilter(filter)}
                                >
                                    {t(`info-panel.filter.${filter}`)}
                                </button>
                            ))}
                        </div>
                        <div className="media-gallery__grid">
                            {filteredMediaMessages.map(media => <MediaTile key={media.url} media={media}/>)}
                            {filteredMediaMessages.length === 0 && (
                                <p className="media-gallery__empty">{t("info-panel.empty.filtered")}</p>
                            )}
                        </div>
                    </>
                ) : currentView === "members" ? (
                    <>
                        <header className="info-panel__media-header">
                            <button type="button" className="info-panel__back" onClick={() => setCurrentView("main")}>
                                <i className="fa-solid fa-arrow-left" aria-hidden="true"/>
                            </button>
                            <h3>{t("info-panel.title.members")}</h3>
                        </header>
                        <div className={"total-list-member"}>
                            Danh sách thành viên ({groupMembers.length})
                        </div>
                        {
                            groupMembers.map(({name}) => (
                                <Fragment>
                                    <div className={"list-users__group"}>
                                        <div
                                            className="conversation-list__avatar conversation-list__avatar--primary img-avatar">
                                            <span>{getStringInitials(name, 2)}</span>
                                        </div>
                                        <div className={"member-info"}>
                                            <div className="member-name">{name}</div>
                                            <div className="member-role">{grantUserRole(name)}</div>
                                        </div>
                                    </div>
                                </Fragment>
                            ))
                        }

                    </>
                ) : currentView === "main" ? (
                    <>
                        <div className="title-container">
                            {onClose && (
                                <button type="button" className="info-panel__back info-panel__close-btn" onClick={onClose} aria-label={t("info-panel.button.back")}>
                                    <i className="fa-solid fa-arrow-left" aria-hidden="true" />
                                </button>
                            )}
                            <h3>{t("info-panel.title.conversation-info")}</h3>
                        </div>

                        <hr/>

                        <div className="user-info">
                            {
                                selectedConversation?.type === 0 && (
                                    <div
                                        className="conversation-list__avatar conversation-list__avatar--primary img-avatar">
                                        <span>{getStringInitials(conversationName, 2)}</span>
                                    </div>
                                )
                            }
                            {
                                selectedConversation?.type === 1 && (
                                    <div className="conversation-list__avatar conversation-list__avatar--group img-avatar">
                                        <img className="conversation-list__avatar-icon" src={groupIcon}/>
                                    </div>
                                )
                            }
                            <div className="username__container">
                                <div className={"name"}>{conversationName}</div>
                            </div>
                        </div>

                        <hr/>

                        {
                            selectedConversation?.type === 1 && (
                                <Fragment>
                                    <div className="resource__image">
                                        <div className="title">{t("info-panel.title.members")}</div>
                                        <Button className={"group-member__total btn"} onClick={handleViewAllMembers}>
                                            <i className="fa-solid fa-user-group"></i>
                                            <span>{groupMembers.length} thành viên</span>
                                        </Button>
                                    </div>
                                    <hr/>
                                </Fragment>
                            )
                        }

                        <div className="resource__image">
                            <div className="title">{t("info-panel.title.image-video")}</div>

                            {latestImageVideoMessages.length > 0 ? (
                                <div className="resource__media-list">
                                    {latestImageVideoMessages.map(media => <MediaTile key={media.url} media={media}/>)}
                                </div>
                            ) : (
                                <p className="resource__media-empty">{t("info-panel.empty.image-video")}</p>
                            )}
                            {imageVideoMessages.length > 0 && (
                                <Button variant="primary" className="btn" onClick={handleViewAllImage}>
                                    {t("info-panel.button.watch-all")}
                                </Button>
                            )}
                        </div>

                        <hr/>

                        <div className="resource__image">
                            <div className="title">{t("info-panel.title.file")}</div>
                            {latestFiles.length > 0 ? (
                                <div className="resource__file-list">
                                    {latestFiles.map(media => <MediaTile key={media.url} media={media} layout="list"/>)}
                                </div>
                            ) : (
                                <p className="resource__media-empty">{t("info-panel.empty.files")}</p>
                            )}
                            {fileMessages.length > 0 && (
                                <Button variant="primary" className="btn" onClick={handleViewAllFiles}>
                                    {t("info-panel.button.watch-all")}
                                </Button>
                            )}
                        </div>

                        {isGroup && (
                            <div className="info-panel__bottom">
                                {leaveError && (
                                    <p className="info-panel__leave-error" role="alert">{leaveError}</p>
                                )}
                                <button type="button" className="info-panel__leave-btn" onClick={handleLeaveRoom}
                                        disabled={leaving}>
                                    <img className="info-panel__leave-icon" src={leaveRoomIcon} alt=""
                                         aria-hidden="true"/>
                                    <span>{leaving ? t("info-panel.button.leaving-room") : t("info-panel.button.leave-room")}</span>
                                </button>
                            </div>
                        )}
                    </>
                ) : null}
            </div>
        </aside>
    );
}
