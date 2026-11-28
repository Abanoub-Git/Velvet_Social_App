import { NextFunction, Request, Response, Router } from "express";
import { IResponse } from "../../common/interface";
import { authentication, responseFormatter, validation } from "../../middleware";
import { notificationAppService } from "./notification.service";
import * as validators from "./notification.validation";

const router = Router({ caseSensitive: true, strict: true });


//Send Notification
router.post("/", authentication(),validation(validators.createNotification),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
            const data = await notificationAppService.createNotification(req.validate.body, req.user);
            return { data, status: 201 };
        }
    )
);

//Get Notifications sent by authenticated user
router.get("/sent",authentication(),validation(validators.getNotifications),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
            const data = await notificationAppService.getSentNotifications(req.user, req.validate.query);
            return { data, status: 200 };
        }
    )
);

//Get unread notifications count
router.get("/unread-count",authentication(),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
            const data = await notificationAppService.getUnreadCount(req.user);
            return { data, status: 200 };
        }
    )
);

//Get total notifications count
router.get("/count",authentication(),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
            const data = await notificationAppService.getTotalCount(req.user);
            return { data, status: 200 };
        }
    )
);

//Mark all my notifications as read / seen
router.patch("/read-all",authentication(),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
            const data = await notificationAppService.markAllAsRead(req.user);
            return { data, status: 200 };
        }
    )
);

router.patch("/seen-all",authentication(),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
            const data = await notificationAppService.markAllAsRead(req.user);
            return { data, status: 200 };
        }
    )
);

router.patch("/seen",authentication(),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
            const data = await notificationAppService.markAllAsRead(req.user);
            return { data, status: 200 };
        }
    )
);

//Delete all sent notifications
router.delete("/sent",authentication(),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
            const data = await notificationAppService.deleteAllNotifications(req.user, "sender");
            return { data, status: 200 };
        }
    )
);

//Get my received notifications (paginated)
router.get( "/",authentication(),validation(validators.getNotifications),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
            const data = await notificationAppService.getReceivedNotifications(req.user, req.validate.query);
            return { data, status: 200 };
        }
    )
);

//Delete all my notifications (or filtered by role query)
router.delete("/",authentication(),validation(validators.deleteNotificationsQuery),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
            const role = req.validate?.query?.role as "recipient" | "sender" | undefined;
            const data = await notificationAppService.deleteAllNotifications(req.user, role);
            return { data, status: 200 };
        }
    )
);

//Get notification by ID
router.get("/:notificationId",authentication(),validation(validators.getSingleNotification),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
            const data = await notificationAppService.getNotificationById(req.validate.params.notificationId, req.user);
            return { data, status: 200 };
        }
    )
);

// Mark specific notification as read / seen
router.patch("/:notificationId/read",authentication(),validation(validators.getSingleNotification),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
            const data = await notificationAppService.markAsRead(req.validate.params.notificationId, req.user);
            return { data, status: 200 };
        }
    )
);

router.patch("/:notificationId/seen",authentication(),validation(validators.getSingleNotification),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
            const data = await notificationAppService.markAsRead(req.validate.params.notificationId, req.user);
            return { data, status: 200 };
        }
    )
);


router.delete("/:notificationId",authentication(),validation(validators.getSingleNotification),
    responseFormatter(
        async (req: Request, res: Response, next: NextFunction): Promise<IResponse> => {
            const data = await notificationAppService.deleteNotification(req.validate.params.notificationId, req.user);
            return { data, status: 200 };
        }
    )
);

export default router;
