import { Router } from 'express';
import { stationsRouter } from '../features/stations/stations.routes';
import { registerRouter } from '../features/register/register.routes';
import { loginRouter } from '../features/login/login.routes';
import { requestCreateRouter } from '../features/request-create/request-create.routes';
import { requestListRouter } from '../features/request-list/request-list.routes';
import { driverRequestsRouter } from '../features/driver-requests/driver-requests.routes';
import { proposalCreateRouter } from '../features/proposal-create/proposal-create.routes';
import { proposalListRouter } from '../features/proposal-list/proposal-list.routes';
import { proposalAcceptRouter } from '../features/proposal-accept/proposal-accept.routes';
import { driverProposalsRouter } from '../features/driver-proposals/driver-proposals.routes';
import { proposalRefuseRouter } from '../features/proposal-refuse/proposal-refuse.routes';
import { requestCancelRouter } from '../features/request-cancel/request-cancel.routes';
import { adminDashboardRouter } from '../features/admin-dashboard/admin-dashboard.routes';
import { proposalCancelRouter } from '../features/proposal-cancel/proposal-cancel.routes';

// Pre-wired: every feature router is already mounted under /api. Members only edit
// their own feature folder, never this file.
export const apiRouter = Router();

apiRouter.use(stationsRouter);
apiRouter.use(registerRouter);
apiRouter.use(loginRouter);
apiRouter.use(requestCreateRouter);
apiRouter.use(requestListRouter);
apiRouter.use(driverRequestsRouter);
apiRouter.use(proposalCreateRouter);
apiRouter.use(proposalListRouter);
apiRouter.use(proposalAcceptRouter);
apiRouter.use(driverProposalsRouter);
apiRouter.use(proposalRefuseRouter);
apiRouter.use(requestCancelRouter);
apiRouter.use(adminDashboardRouter);
apiRouter.use(proposalCancelRouter);
