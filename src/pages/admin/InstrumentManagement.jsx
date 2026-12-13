import ManagementLayout from "../../components/admin/ManagementLayout";
import { useDispatch, useSelector } from 'react-redux';
import { useState, useEffect } from 'react';
import { getAllInstruments, clearError } from '../../store/instrumentsSlice';
import AlertToast from "../../components/common/AlertToast";
import InstrumentForm from "../../components/admin/InstrumentForm";

function InstrumentManagement() {

  const dispatch = useDispatch();
  
  const { list, status, error } = useSelector((state) => state.instruments);

  useEffect(() => {
    if (status === 'idle')
      dispatch(getAllInstruments());
  }, [dispatch, status]);

  const closeErrorToast = () => {
    dispatch(clearError());
  }

  const [selected, setSelected] = useState(null);

  return (
    <>
      {error && <AlertToast bg="danger" closeToast={closeErrorToast} message={error.message} />}
      <ManagementLayout
        title="Strumenti"
        items={list}
        selectedId={selected === 'new' ? 'new' : selected?.id}
        onSelect={setSelected}
        onNew={() => setSelected('new')}
        renderItem={(i) => i.name}
        loading={status === 'loading'}
      >
        <InstrumentForm
          key={selected === 'new' ? 'new' : selected?.id}
          instrument={selected === 'new' ? null : selected}
          onSaved={(saved) => { dispatch(getAllInstruments()); setSelected(saved); }}
          onDeleted={() => { dispatch(getAllInstruments()); setSelected(null); }}
        />
      </ManagementLayout>
    </>
  );
}

export default InstrumentManagement;