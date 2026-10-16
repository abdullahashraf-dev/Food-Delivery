import { Request, RequestHandler, Response } from 'express';
import { HttpStatus } from '../enums';
import { toAddress, toAddressList } from '../mappers';
import { asyncHandler } from '../middlewares';
import { customerService } from '../services';
import { ok } from '../shared';

export class AddressController {
  public listAddresses: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const addresses = await customerService.getCustomerAddresses(req.customerId!);

    res.status(HttpStatus.OK).json(ok(toAddressList(addresses)));
  });

  public createAddress: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const address = await customerService.createAddress(req.customerId!, req.validated!.body);

    res.status(HttpStatus.CREATED).json(ok(toAddress(address), 'Address created'));
  });

  public updateAddress: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const address = await customerService.updateAddress(
      req.customerId!,
      req.validated!.params.addressId,
      req.validated!.body,
    );

    res.status(HttpStatus.OK).json(ok(toAddress(address)));
  });

  public deleteAddress: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const address = await customerService.deleteAddress(
      req.customerId!,
      req.validated!.params.addressId,
    );

    res.status(HttpStatus.OK).json(ok(toAddress(address), 'Address deleted'));
  });

  public setDefaultAddress: RequestHandler = asyncHandler(async (req: Request, res: Response) => {
    const address = await customerService.setDefaultAddress(
      req.customerId!,
      req.validated!.params.addressId,
    );

    res.status(HttpStatus.OK).json(ok(toAddress(address)));
  });
}

export const addressController = new AddressController();
