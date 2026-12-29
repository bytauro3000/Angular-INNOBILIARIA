import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { finalize } from 'rxjs';
import { LoadingBarService } from './loading-bar.service';

export const loadingBarInterceptor: HttpInterceptorFn = (req, next) => {
  const loadingBar = inject(LoadingBarService);
  loadingBar.requestStart();

  return next(req).pipe(finalize(() => loadingBar.requestEnd()));
};
